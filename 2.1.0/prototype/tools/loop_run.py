#!/usr/bin/env python3
"""Deterministic stage runner for generated prototype-loop projects."""

from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime
from functools import lru_cache
from pathlib import Path


LOOP_TOOL_VERSION = "2026-10-08-chain-integrity-v3"

STAGES = [f"S{i}" for i in range(10)]
STAGE_NAMES = {
    "S0": "总控启动",
    "S1": "项目讨论",
    "S2": "计划门禁",
    "S3": "项目记忆生成",
    "S4": "项目初始化",
    "S5": "项目结构读取",
    "S6": "需求实现拆分",
    "S7": "实现与单步验证循环",
    "S8": "全局验证",
    "S9": "按需补充与收尾",
}

# A stage is complete only after the gate that allows the next stage has passed.
# S5 completion runs the s6 gate (the "ready to decompose" check) so that the
# pre-decomposition inputs — project memory, field-map and the S5 structure
# summary — are enforced before S6 decomposition, not left to a gate that is
# never triggered automatically.
COMPLETION_GATES = {
    "S4": "s4",
    "S5": "s6",
    "S6": "s7",
    "S7": "s8",
    "S8": "s9",
    "S9": "final",
}

NEXT_STAGE = {
    "S0": "S1",
    "S1": "S2",
    "S2": "S3",
    "S3": "S4",
    "S4": "S5",
    "S5": "S6",
    "S6": "S7",
    "S7": "S8",
    "S8": "S9",
    "S9": "none",
}

STAGE_DISPATCH = {
    "S0": {
        "owner": "prototype-loop-orchestrator",
        "skill": "SKILL.md",
        "contract": None,
        "supportSkills": [],
        "tokenPolicy": "control_minimal",
    },
    "S1": {
        "owner": "superpowers-pm-prototype/skills/brainstorming",
        "skill": "skill-library/superpowers-pm-prototype/skills/brainstorming/SKILL.md",
        "contract": "orchestrator/agent-contracts/s1-discussion.yaml",
        "supportSkills": [],
        "tokenPolicy": "brief_scoped",
    },
    "S2": {
        "owner": "prototype-loop-orchestrator",
        "skill": "SKILL.md",
        "contract": None,
        "supportSkills": [],
        "tokenPolicy": "confirmed_plan_scoped",
    },
    "S3": {
        "owner": "memory-generator",
        "skill": "skill-library/memory-generator/SKILL.md",
        "contract": "orchestrator/agent-contracts/s3-memory.yaml",
        "supportSkills": [],
        "tokenPolicy": "source_summary_scoped",
    },
    "S4": {
        "owner": "loop-project-scaffolder",
        "skill": "skill-library/loop-project-scaffolder/SKILL.md",
        "contract": None,
        "supportSkills": [],
        "tokenPolicy": "structure_scoped",
    },
    "S5": {
        "owner": "structure-reader",
        "skill": "skill-library/structure-reader/SKILL.md",
        "contract": None,
        "supportSkills": [],
        "tokenPolicy": "structure_summary_scoped",
    },
    "S6": {
        "owner": "project-decomposer",
        "skill": "skill-library/project-decomposer/SKILL.md",
        "contract": "orchestrator/agent-contracts/s6-decomposer.yaml",
        "supportSkills": [],
        "tokenPolicy": "structure_and_memory_scoped",
    },
    "S7": {
        "owner": "prototype-builder",
        "skill": "skill-library/prototype-builder/SKILL.md",
        "contract": "orchestrator/agent-contracts/s7-builder.yaml",
        "supportSkills": [
            "prototype-verifier",
            "playwright-cli",
            "superpowers-pm-prototype/skills/systematic-debugging",
            "superpowers-pm-prototype/skills/verification-before-completion",
        ],
        "tokenPolicy": "step_scoped",
    },
    "S8": {
        "owner": "prototype-verifier",
        "skill": "skill-library/prototype-verifier/SKILL.md",
        "contract": None,
        "supportSkills": ["playwright-cli", "superpowers-pm-prototype/skills/systematic-debugging"],
        "tokenPolicy": "global_verification_scoped",
    },
    "S9": {
        "owner": "annotation-generator",
        "skill": "skill-library/annotation-generator/SKILL.md",
        "contract": "orchestrator/agent-contracts/s9-annotation.yaml",
        "supportSkills": ["superpowers-pm-prototype/skills/systematic-debugging"],
        "tokenPolicy": "verified_annotation_scoped",
    },
}

STAGE_REMINDERS: dict[str, str] = {
    "S0": "LLM Wiki/query 材料须先进入需求分析 Loop；原型只消费 G3 冻结结论。未纳入基线的新材料不要在原型阶段读取。",
    "S1": "只补充原型专属决策，不制定 Wiki 调用计划、不读取 Wiki/query 正文；业务资料缺口退回需求分析 Loop。",
    "S3": "从冻结基线保留基础事实、功能、规则、字段与 FLOW/SC/SEQ 入口；来源索引仅作追溯，不读取 Wiki/query 正文。",
    "S6": "按已确认基础事实及相关 SC/SEQ 规划交互、Mock 与分支验收；发布图页不能替代实现时序逻辑。",
    "S7": "按当前步骤的冻结事实与流程/时序实现状态反馈；图集只读复用，不重算几何，也不直接消费 Wiki。",
    "S8": "S8 需要进行全局验证（打开入口页面、检查核心导航、验证跨页面流程），完成全局验证并记录 Scope: global / Result: pass 后，再运行 complete --stage S8。",
}

OWNER_ACTIONS = {
    "pm": "PM 确认",
    "agent": "Agent 补齐",
    "verifier": "Agent 验证",
    "system": "脚本/状态修复",
    "cleanup": "交付清理",
}

STARTUP_PLAN_PATH = Path("memory/project-startup-plan.md")
STARTUP_PLAN_REQUIRED_SECTIONS = [
    "## 文件规则",
    "## 启动来源",
    "## 产品形态",
    "## 项目目的",
    "## 项目范围",
    "## 非本期范围",
    "## UI 风格",
    "## 参考资料",
    "## 数据和字段来源",
    "## 整体页面结构",
    "## 核心流程",
    "## 验收方向",
    "## 约束和风险",
    "## S2 前待确认问题",
]
STARTUP_PLAN_PLACEHOLDERS = ("待补充", "待确认", "待定", "TODO", "TBD")
PLACEHOLDER_PATTERNS = [
    re.compile(r"^\s*[-*]\s*(待补充|待确认|待定|TODO|TBD)[。.]?\s*$", re.IGNORECASE),
    re.compile(r"[:：|]\s*(待补充|待确认|待定|TODO|TBD)[。.]?\s*(?:\||$)", re.IGNORECASE),
]
CLAUDE_PATH = Path("CLAUDE.md")
CLAUDE_REQUIRED_MARKERS = [
    "@memory/project.md",
    "@memory/project-startup-plan.md",
    "@memory/business-rules.md",
    "@memory/feature-list.md",
    "@memory/source-materials.md",
    "@memory/open-items.md",
    "## Loop 阶段预检",
    "## 开始工作前",
    "## 项目执行边界",
]
FINAL_SNAPSHOT_PATH = Path("memory/final-snapshot.json")
FINAL_SNAPSHOT_VERSION = 2
FINAL_SNAPSHOT_EXCLUDED_PARTS = {
    ".git", "node_modules", "tools", ".loop-history", "__pycache__", ".claude", ".codex", ".agents",
}
FINAL_SNAPSHOT_EXCLUDED_FILES = {
    "config/workflow.json", "memory/final-snapshot.json", "memory/stage-log.md",
    "memory/loop-status.md", "memory/circuit-state.json", ".DS_Store",
}
PLAN_APPROVAL_VERSION = "plan-approval-v3-deliverables"
IMPORTED_PLAN_APPROVAL_VERSION = "plan-approval-v3-analysis-deliverables"
ANALYSIS_CONFIG_PATH = Path("config/requirement-analysis.json")
ITERATION_ARCHIVE_ROOT = Path(".loop-history/iterations")

PROJECT_MEMORY_REQUIRED = {
    Path("memory/project.md"): [
        "## 产品目标",
        "## 目标用户",
        "## 核心页面列表",
        "## 核心用户路径",
        "## 主要数据对象",
        "## 交付方式",
    ],
    Path("memory/business-rules.md"): ["#"],
    Path("memory/feature-list.md"): ["FUNC-"],
    Path("memory/source-materials.md"): ["SRC-"],
    Path("memory/field-map.md"): ["FLD-", "No field-level source"],
    Path("memory/open-items.md"): ["#"],
}

RUNTIME_PACKAGE_ROOT = Path("tools/prototype-loop-orchestrator")


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="ignore")


def load_json(path: Path) -> dict:
    try:
        return json.loads(read_text(path))
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def write_json(path: Path, data: dict) -> None:
    """Atomically write JSON to path using a temp-file + rename strategy.

    This prevents partial/corrupt files if the process crashes mid-write.  On
    most filesystems rename(2) is atomic when src and dst are on the same volume.
    """
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    fd, tmp = tempfile.mkstemp(dir=str(path.parent), prefix=path.name + ".", suffix=".tmp")
    try:
        os.write(fd, payload.encode("utf-8"))
        os.fsync(fd)
    finally:
        os.close(fd)
    os.replace(tmp, path)


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def requirement_analysis_binding(project: Path) -> tuple[str | None, list[str]]:
    """Return the imported baseline manifest hash and any binding errors."""
    config_path = project / ANALYSIS_CONFIG_PATH
    config = load_json(config_path)
    if not config or config.get("mode") in {None, "none"}:
        return None, []
    if config.get("mode") != "imported":
        return None, ["config/requirement-analysis.json mode 只允许 none 或 imported"]
    errors: list[str] = []
    if config.get("status") != "verified":
        errors.append("导入的需求分析基线未标记为 verified")
    manifest_hash = str(config.get("manifestSha256") or "")
    if not re.fullmatch(r"[0-9a-f]{64}", manifest_hash):
        errors.append("导入的需求分析基线缺少有效 manifestSha256")
    relative = str(config.get("baselineRoot") or "")
    if not relative:
        errors.append("导入的需求分析基线缺少 baselineRoot")
        return manifest_hash or None, errors
    baseline = (project / relative).resolve()
    try:
        baseline.relative_to(project.resolve())
    except ValueError:
        errors.append("导入的需求分析 baselineRoot 越出项目目录")
        return manifest_hash or None, errors
    manifest_path = baseline / "delivery-manifest.json"
    if not manifest_path.is_file():
        errors.append("导入的需求分析基线缺少 delivery-manifest.json")
    elif manifest_hash and file_sha256(manifest_path) != manifest_hash:
        errors.append("导入的需求分析 manifest 已变化；必须重新导入并重新批准计划")
    return manifest_hash or None, errors


@lru_cache(maxsize=1)
def control_preflight():
    path = Path(__file__).with_name("loop_preflight.py")
    spec = importlib.util.spec_from_file_location("loop_control_preflight", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def snapshot_policy(project: Path) -> dict:
    workflow = load_json(project / "config/workflow.json")
    iteration = workflow.get("currentIteration", {})
    return {key: iteration.get(key) for key in (
        "planApprovalId", "approvedDeliverables", "requestedDeliverables", "optionalDeliverableRequests", "annotationDeliveryMode",
    )}


def snapshot_file_hash(path: Path) -> str:
    if path.is_symlink():
        return hashlib.sha256(("symlink:" + os.readlink(path)).encode()).hexdigest()
    return file_sha256(path)


def final_snapshot_files(project: Path) -> list[Path]:
    files: set[Path] = set()
    for directory, names, filenames in os.walk(project, followlinks=False):
        # Prune tool/history trees rather than hashing only selected extensions.
        names[:] = [name for name in names if name not in FINAL_SNAPSHOT_EXCLUDED_PARTS]
        for name in filenames + [name for name in names if (Path(directory) / name).is_symlink()]:
            path = Path(directory) / name
            relative = path.relative_to(project).as_posix()
            if relative in FINAL_SNAPSHOT_EXCLUDED_FILES or name == ".DS_Store":
                continue
            files.add(path)
    return sorted(files, key=lambda item: item.relative_to(project).as_posix())


def build_final_snapshot(project: Path) -> dict:
    files = []
    for path in final_snapshot_files(project):
        relative = path.relative_to(project).as_posix()
        stat = path.lstat()
        files.append(
            {
                "path": relative,
                "sha256": snapshot_file_hash(path),
                "mtime": datetime.fromtimestamp(stat.st_mtime).isoformat(timespec="seconds"),
            }
        )
    return {
        "snapshotVersion": FINAL_SNAPSHOT_VERSION,
        "workflowPolicy": snapshot_policy(project),
        "toolVersion": LOOP_TOOL_VERSION,
        "createdAt": datetime.now().isoformat(timespec="seconds"),
        "gate": "final",
        "files": files,
    }


def write_final_snapshot(project: Path) -> None:
    write_json(project / FINAL_SNAPSHOT_PATH, build_final_snapshot(project))


def final_dirty_report(project: Path) -> dict:
    workflow = load_json(project / "config" / "workflow.json")
    if str(workflow.get("stage") or "").lower() != "none":
        return {"dirty": False, "reason": "workflow-not-final"}
    snapshot_path = project / FINAL_SNAPSHOT_PATH
    if not snapshot_path.exists():
        return {
            "dirty": True,
            "reason": "missing-final-snapshot",
            "changed": [],
            "message": "项目已进入 none 终态，但缺少 memory/final-snapshot.json；请重新运行 final。",
        }
    snapshot = load_json(snapshot_path)
    if snapshot.get("snapshotVersion") != FINAL_SNAPSHOT_VERSION:
        return {"dirty": True, "reason": "snapshot-upgrade-required", "changed": [],
                "message": "旧版 final 快照覆盖不完整；请重新运行 final，不能自动给当前文件补盖通过。"}
    old_files = {item.get("path"): item for item in snapshot.get("files", []) if isinstance(item, dict)}
    current = {path.relative_to(project).as_posix(): snapshot_file_hash(path) for path in final_snapshot_files(project)}
    changed: list[str] = []
    if snapshot.get("workflowPolicy") != snapshot_policy(project):
        changed.append("modified:config/workflow.json#approved-deliverables")
    for relative, old in sorted(old_files.items()):
        if relative not in current:
            changed.append(f"deleted:{relative}")
        elif current[relative] != old.get("sha256"):
            changed.append(f"modified:{relative}")
    for relative in sorted(set(current) - set(old_files)):
        changed.append(f"added:{relative}")
    return {
        "dirty": bool(changed),
        "reason": "hash-mismatch" if changed else "clean",
        "snapshotAt": snapshot.get("createdAt"),
        "toolVersion": snapshot.get("toolVersion"),
        "changed": changed,
    }


def dispatch_resource_path(project: Path, relative_path: str | None) -> str | None:
    if not relative_path:
        return None
    candidates = [
        project / RUNTIME_PACKAGE_ROOT / relative_path,
        project / relative_path,
    ]
    for candidate in candidates:
        if candidate.exists():
            return candidate.relative_to(project).as_posix()
    return relative_path


def dispatch_resource_available(project: Path, relative_path: str | None) -> bool | None:
    if not relative_path:
        return None
    return any(
        candidate.exists()
        for candidate in [project / RUNTIME_PACKAGE_ROOT / relative_path, project / relative_path]
    )


def final_dirty_errors(project: Path) -> list[str]:
    report = final_dirty_report(project)
    if not report.get("dirty"):
        return []
    changed = report.get("changed") or []
    if changed:
        preview = ", ".join(changed[:10])
        if len(changed) > 10:
            preview += f", ... +{len(changed) - 10}"
        return [f"final 交付快照已失效，需要重新运行 final；变化文件：{preview}"]
    return [str(report.get("message") or "final 交付快照缺失或已失效，需要重新运行 final")]


def validate_startup_plan(project: Path) -> list[str]:
    path = project / STARTUP_PLAN_PATH
    errors: list[str] = []
    if not path.exists():
        return [f"缺失项目启动规划：{STARTUP_PLAN_PATH.as_posix()}"]
    text = read_text(path)
    if len(text.strip()) < 600:
        errors.append("项目启动规划内容过短，不能支撑 S1 启动规划")
    for section in STARTUP_PLAN_REQUIRED_SECTIONS:
        if section not in text:
            errors.append(f"项目启动规划缺少章节：{section}")
    if contains_unresolved_placeholder(text):
        errors.append("项目启动规划仍包含占位内容，S1 不能完成")
    return errors


def validate_claude_rules(project: Path) -> list[str]:
    path = project / CLAUDE_PATH
    errors: list[str] = []
    if not path.exists():
        return [f"缺失项目级执行规则：{CLAUDE_PATH.as_posix()}"]
    text = read_text(path)
    if len(text.strip()) < 800:
        errors.append("CLAUDE.md 内容过短，不能作为项目级执行规则")
    for marker in CLAUDE_REQUIRED_MARKERS:
        if marker not in text:
            errors.append(f"CLAUDE.md 缺少项目级执行规则或记忆引用：{marker}")
    if contains_unresolved_placeholder(text):
        errors.append("CLAUDE.md 仍包含占位内容，S2 不能完成")
    return errors


def validate_project_memory(project: Path) -> list[str]:
    errors: list[str] = []
    for relative, markers in PROJECT_MEMORY_REQUIRED.items():
        path = project / relative
        if not path.exists():
            errors.append(f"缺失项目记忆文件：{relative.as_posix()}")
            continue
        text = read_text(path)
        min_length = 10 if relative == Path("memory/open-items.md") else 80
        if len(text.strip()) < min_length:
            errors.append(f"项目记忆内容过短：{relative.as_posix()}")
        if relative == Path("memory/field-map.md"):
            has_field_row = any(re.match(r"^\|\s*FLD-\d+\s*\|", line) for line in text.splitlines())
            has_no_source = any(
                re.match(r"^\s*(?:[-*]\s*)?No field-level source\s*[:：|-]", line.strip(), re.IGNORECASE)
                for line in text.splitlines()
            )
            if not has_field_row and not has_no_source:
                errors.append("字段映射必须包含 FLD-* 字段行，或声明 No field-level source: 原因")
        else:
            for marker in markers:
                if marker not in text:
                    errors.append(f"项目记忆缺少内容标记：{relative.as_posix()} -> {marker}")
        if contains_unresolved_placeholder(text):
            errors.append(f"项目记忆仍包含占位内容：{relative.as_posix()}")
    return errors


def contains_unresolved_placeholder(text: str) -> bool:
    """Return true only for standalone template values, not business prose.

    Risk descriptions may legitimately contain words such as ``待确认`` while
    still being fully specified (for example, an accepted-risk statement).
    Treating every substring occurrence as a template placeholder makes an
    imported, hash-locked fact impossible to consume without modification.
    """
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if any(pattern.search(line) for pattern in PLACEHOLDER_PATTERNS):
            return True
    return False


def freeze_startup_plan(project: Path, frozen_at: str | None = None) -> None:
    path = project / STARTUP_PLAN_PATH
    workflow_path = project / "config" / "workflow.json"
    workflow = load_json(workflow_path)
    frozen = workflow.setdefault("frozenArtifacts", {})
    frozen[STARTUP_PLAN_PATH.as_posix()] = {
        "sha256": file_sha256(path),
        "frozenAtStage": "S2",
        "frozenAt": frozen_at or datetime.now().isoformat(timespec="seconds"),
    }
    analysis_hash, analysis_errors = requirement_analysis_binding(project)
    if analysis_errors:
        raise ValueError("；".join(analysis_errors))
    if analysis_hash:
        frozen["requirement-analysis:manifest"] = {
            "sha256": analysis_hash,
            "frozenAtStage": "S2",
            "frozenAt": frozen_at or datetime.now().isoformat(timespec="seconds"),
        }
    write_json(workflow_path, workflow)


def mark_iteration_flags(project: Path, **flags: object) -> None:
    path = project / "config" / "workflow.json"
    workflow = load_json(path)
    iteration = workflow.setdefault("currentIteration", {})
    iteration.update(flags)
    write_json(path, workflow)


def requested_deliverables(project: Path) -> dict[str, bool]:
    """Return explicit optional-deliverable requests; missing legacy flags mean false."""
    workflow = load_json(project / "config" / "workflow.json")
    iteration = workflow.get("currentIteration")
    raw = iteration.get("requestedDeliverables") if isinstance(iteration, dict) else None
    if not isinstance(raw, dict):
        raw = {}
    return {
        "interactionDoc": raw.get("interactionDoc") is True,
        "annotations": raw.get("annotations") is True,
    }


def plan_approval_id(
    project: Path,
    iteration_name: str,
    approved_at: str,
    approved_by: str,
    evidence: str,
    startup_hash: str,
    claude_hash: str,
    analysis_manifest_hash: str | None = None,
    approved_deliverables: dict | None = None,
) -> str:
    parts = [
        project_record_salt(project),
        iteration_name,
        approved_at,
        approved_by,
        evidence,
        startup_hash,
        claude_hash,
    ]
    if analysis_manifest_hash:
        parts.extend(["requirement-analysis", analysis_manifest_hash])
    if approved_deliverables is not None:
        parts.extend(["deliverables", control_preflight().canonical_hash(approved_deliverables)])
    payload = ":".join(parts)
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


def validate_plan_approval(project: Path) -> list[str]:
    workflow = load_json(project / "config" / "workflow.json")
    iteration = workflow.get("currentIteration")
    if not isinstance(iteration, dict):
        return ["缺少 currentIteration，必须先执行 approve-plan 记录 PM 确认"]

    errors: list[str] = []
    required = {
        "name": "迭代名称",
        "pmApprovedAt": "PM 确认时间",
        "pmApprovedBy": "确认人",
        "pmApprovalEvidence": "确认依据",
        "approvedStartupPlanSha256": "启动规划摘要",
        "approvedClaudeSha256": "项目规则摘要",
        "planApprovalId": "审批记录编号",
    }
    for key, label in required.items():
        value = str(iteration.get(key) or "").strip()
        if not value or value in {"待确认", "待补充", "draft"}:
            errors.append(f"计划门禁缺少{label}：currentIteration.{key}")
    if errors:
        return errors

    errors.extend(control_preflight().deliverable_approval_errors(iteration))
    requested = iteration.get("requestedDeliverables")
    if requested is not None:
        if not isinstance(requested, dict):
            errors.append("currentIteration.requestedDeliverables 必须是对象")
        else:
            for key in ("interactionDoc", "annotations"):
                if key not in requested or not isinstance(requested.get(key), bool):
                    errors.append(
                        f"可选交付开关必须是布尔值：currentIteration.requestedDeliverables.{key}"
                    )
    if errors:
        return errors

    startup_path = project / STARTUP_PLAN_PATH
    claude_path = project / CLAUDE_PATH
    if not startup_path.exists() or not claude_path.exists():
        return errors + ["计划审批引用的启动规划或 CLAUDE.md 已不存在"]

    startup_hash = file_sha256(startup_path)
    claude_hash = file_sha256(claude_path)
    analysis_hash, analysis_errors = requirement_analysis_binding(project)
    errors.extend(analysis_errors)
    if iteration.get("approvedStartupPlanSha256") != startup_hash:
        errors.append("项目启动规划在 PM 确认后发生变化，必须重新执行 approve-plan")
    if iteration.get("approvedClaudeSha256") != claude_hash:
        errors.append("CLAUDE.md 在 PM 确认后发生变化，必须重新执行 approve-plan")
    if analysis_hash:
        if iteration.get("approvedRequirementAnalysisManifestSha256") != analysis_hash:
            errors.append("需求分析冻结基线未被当前 PM 计划批准记录绑定，必须重新执行 approve-plan")
        if iteration.get("planApprovalVersion") != IMPORTED_PLAN_APPROVAL_VERSION:
            errors.append("导入基线项目必须使用绑定交付选择的 v3 审批记录")
    expected = plan_approval_id(
        project,
        str(iteration["name"]),
        str(iteration["pmApprovedAt"]),
        str(iteration["pmApprovedBy"]),
        str(iteration["pmApprovalEvidence"]),
        startup_hash,
        claude_hash,
        analysis_hash,
        iteration.get("approvedDeliverables"),
    )
    if iteration.get("planApprovalId") != expected:
        errors.append("计划审批记录校验失败，必须由 approve-plan 重新生成")
    return errors


def sync_interaction_document_navigation(project: Path, enabled: bool) -> None:
    """Update the single generated navigation flag without rewriting the shell."""
    path = project / 'js/delivery-nav.js'
    if not path.is_file() or path.is_symlink():
        return
    text = path.read_text(encoding='utf-8')
    _, executable = control_preflight().delivery_javascript_text(text)
    pattern = r'(?m)^([ \t]*(?:var|let|const)[ \t]+includeInteractionDoc[ \t]*=[ \t]*)(true|false)([ \t]*;[ \t]*)$'
    matches = list(re.finditer(pattern, executable))
    if len(matches) != 1 or len(re.findall(r'\bincludeInteractionDoc\s*=(?!=)', executable)) != 1:
        # A legacy dynamic navigation or a modified shell must be reviewed by
        # the existing navigation gate; never blindly replace arbitrary JS.
        return
    match = matches[0]
    desired = str(enabled).lower()
    if match.group(2) != desired:
        path.write_text(text[:match.start(2)] + desired + text[match.end(2):], encoding='utf-8')


def approve_plan(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    current_stage = current_workflow_stage(project)
    if current_stage != "s2" and not args.reapprove_existing:
        print("- ERROR: approve-plan 默认只能在 S2 执行；旧项目补录必须显式使用 --reapprove-existing。")
        return 1
    if current_stage not in {"s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "none"}:
        print(f"- ERROR: 当前阶段 {current_stage} 不允许记录计划确认。")
        return 1
    analysis_hash, analysis_errors = requirement_analysis_binding(project)
    errors = validate_startup_plan(project) + validate_claude_rules(project) + analysis_errors
    iteration_name = args.iteration_name.strip()
    approved_by = args.approved_by.strip()
    evidence = args.evidence.strip()
    if not iteration_name or iteration_name in {"待确认", "待补充", "draft"}:
        errors.append("必须提供明确的本轮迭代名称")
    if not approved_by:
        errors.append("必须记录确认人")
    if len(evidence) < 6:
        errors.append("必须记录可追溯的 PM 确认依据，不能由脚本自动推定")
    if errors:
        output = "\n".join(f"- ERROR: {item}" for item in errors)
        write_loop_status(
            project,
            title="PM 确认计划",
            passed=False,
            stage="S2",
            output=output,
            next_step="请先补齐并由 PM 明确确认启动规划和项目级 CLAUDE.md。",
        )
        print(output)
        return 1

    approved_at = datetime.now().isoformat(timespec="seconds")
    annotation_mode = getattr(args, "annotation_mode", None)
    if annotation_mode and not args.with_annotations:
        print("- ERROR: --annotation-mode 必须与 --with-annotations 一起使用。")
        return 1
    approved_deliverables = {
        "interactionDoc": bool(args.with_interaction_doc),
        "annotations": bool(args.with_annotations),
    }
    startup_hash = file_sha256(project / STARTUP_PLAN_PATH)
    claude_hash = file_sha256(project / CLAUDE_PATH)
    approval_id = plan_approval_id(
        project,
        iteration_name,
        approved_at,
        approved_by,
        evidence,
        startup_hash,
        claude_hash,
        analysis_hash,
        approved_deliverables,
    )
    mark_iteration_flags(
        project,
        name=iteration_name,
        planConfirmed=True,
        projectRulesWritten=True,
        status="confirmed",
        confirmedAt=approved_at,
        pmApprovedAt=approved_at,
        pmApprovedBy=approved_by,
        pmApprovalEvidence=evidence,
        approvedStartupPlanSha256=startup_hash,
        approvedClaudeSha256=claude_hash,
        approvedRequirementAnalysisManifestSha256=analysis_hash,
        planApprovalVersion=IMPORTED_PLAN_APPROVAL_VERSION if analysis_hash else PLAN_APPROVAL_VERSION,
        planApprovalId=approval_id,
        startupPlanFrozenAt=approved_at,
        approvedDeliverables=approved_deliverables,
        requestedDeliverables=approved_deliverables,
        optionalDeliverableRequests=[],
    )
    if annotation_mode:
        mark_iteration_flags(project, annotationDeliveryMode=annotation_mode)
    sync_interaction_document_navigation(project, approved_deliverables['interactionDoc'])
    freeze_startup_plan(project, approved_at)
    write_loop_status(
        project,
        title="PM 确认计划",
        passed=True,
        stage="S2",
        output=f"planApprovalId: {approval_id}",
        next_step="计划已冻结；总控现在可以完成 S2。",
    )
    requested_labels = []
    if args.with_interaction_doc:
        requested_labels.append("interactionDoc")
    if args.with_annotations:
        requested_labels.append("annotations")
    requested_summary = ", ".join(requested_labels) if requested_labels else "none"
    print(
        f"Plan approved for iteration: {iteration_name} ({approval_id}); "
        f"optional deliverables: {requested_summary}"
    )
    return 0


def request_deliverables(args: argparse.Namespace) -> int:
    """Record a later explicit request and reopen S9 when the project is final."""
    project = Path(args.project).expanduser().resolve()
    stage = current_workflow_stage(project)
    if stage in {"s0", "s1", "s2"}:
        print(
            "- ERROR: 计划冻结前请在 approve-plan 使用 --with-interaction-doc / "
            "--with-annotations 记录可选交付。"
        )
        return 1
    if stage not in {"s3", "s4", "s5", "s6", "s7", "s8", "s9", "none"}:
        print(f"- ERROR: 当前阶段 {stage or 'unknown'} 不允许追加可选交付请求。")
        return 1
    if not args.interaction_doc and not args.annotations:
        print("- ERROR: 至少指定 --interaction-doc 或 --annotations。")
        return 1
    requested_by = args.requested_by.strip()
    evidence = args.evidence.strip()
    if not requested_by or len(evidence) < 6:
        print("- ERROR: 必须记录请求人和至少 6 个字符的明确请求依据。")
        return 1
    approval_errors = validate_plan_approval(project)
    if approval_errors:
        print("\n".join(f"- ERROR: {item}" for item in approval_errors))
        return 1

    workflow_path = project / "config" / "workflow.json"
    workflow = load_json(workflow_path)
    iteration = workflow.setdefault("currentIteration", {})
    current = requested_deliverables(project)
    annotation_mode = getattr(args, "annotation_mode", None)
    if annotation_mode and not args.annotations:
        print("- ERROR: --annotation-mode 必须与 --annotations 一起使用。")
        return 1
    mode_changed = annotation_mode == 'visible' and iteration.get('annotationDeliveryMode', 'prompt') != 'visible'
    new_annotations = bool(args.annotations) and (not current["annotations"] or mode_changed)
    new_document = bool(args.interaction_doc) and not current['interactionDoc']
    restart_stage = ("s6" if new_annotations and stage in {"s7", "s8", "s9", "none"}
                     else "s7" if new_document and stage in {"s7", "s8", "s9", "none"}
                     else "s9" if stage == "none" else None)
    flags = {"interactionDoc": bool(args.interaction_doc), "annotations": bool(args.annotations)}
    current = {key: current[key] or flags[key] for key in current}
    iteration["requestedDeliverables"] = current
    if annotation_mode:
        iteration['annotationDeliveryMode'] = annotation_mode
    record = {
        "requestedAt": datetime.now().isoformat(timespec="microseconds"),
        "requestedBy": requested_by,
        "evidence": evidence,
        "deliverables": flags,
        "restartStage": restart_stage,
    }
    requests = iteration.setdefault("optionalDeliverableRequests", [])
    previous_id = requests[-1]["requestId"] if requests else iteration["planApprovalId"]
    record["requestId"] = control_preflight().deliverable_request_id(iteration["planApprovalId"], previous_id, record)
    requests.append(record)
    if restart_stage:
        for number in range(int(restart_stage[1:]), 10):
            workflow_stages(workflow)[f"s{number}"] = "pending"
            append_stage_log(project, f"S{number}", "none", "invalidated",
                             f"Optional request {record['requestId']}", "", "", "none", evidence)
        workflow["stage"] = restart_stage
    if restart_stage in {"s6", "s7"}:
        workflow['verificationEpoch'] = record['requestId'][:16]
        log = project / "memory/verification-log.md"
        with log.open("a", encoding="utf-8") as handle:
            handle.write(f"\n<!-- verification-epoch: {record['requestId']} -->\n")
    write_json(workflow_path, workflow)
    if new_document:
        sync_interaction_document_navigation(project, True)
    print(
        "Optional deliverables requested: "
        f"interactionDoc={str(current['interactionDoc']).lower()}, "
        f"annotations={str(current['annotations']).lower()}."
    )
    if restart_stage:
        print(f"Workflow reopened at {restart_stage.upper()}; complete the affected stages again.")
    return 0


def archive_iteration_state(project: Path, iteration_name: str) -> Path:
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    slug = re.sub(r"[^A-Za-z0-9._-]+", "-", iteration_name).strip("-") or "iteration"
    archive = project / ITERATION_ARCHIVE_ROOT / f"{stamp}-{slug}"
    archive.mkdir(parents=True, exist_ok=False)
    paths = [
        Path("CLAUDE.md"),
        Path("config/project.json"),
        Path("config/requirement-analysis.json"),
        Path("config/workflow.json"),
        Path("docs/decisions.md"),
        Path("annotations/annotations.js"),
        Path("memory"),
    ]
    for relative in paths:
        source = project / relative
        if not source.exists():
            continue
        destination = archive / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        if source.is_dir():
            shutil.copytree(source, destination)
        else:
            shutil.copy2(source, destination)
    return archive


def begin_iteration(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    if current_workflow_stage(project) != "none":
        print("- ERROR: begin-iteration 只用于已经完成并进入 none 终态的项目；首次项目直接从 S0 开始。")
        return 1
    dirty = final_dirty_report(project)
    if dirty.get("dirty"):
        print("- ERROR: 当前终态文件已变化，请先完成 final 复验再开始新一轮。")
        return 1
    iteration_name = args.iteration_name.strip()
    if not iteration_name:
        print("- ERROR: 必须提供新一轮迭代名称。")
        return 1
    scaffolder = (
        project
        / RUNTIME_PACKAGE_ROOT
        / "skill-library/loop-project-scaffolder/scripts/create_project.py"
    )
    if not scaffolder.exists():
        print("- ERROR: 项目运行包缺少新迭代重置工具；请先从最新 loop 执行 --sync-runtime。")
        return 1
    archive = archive_iteration_state(project, iteration_name)
    command = [
        sys.executable,
        str(scaffolder),
        str(project),
        "--name",
        iteration_name,
        "--migrate",
        "--apply",
        "--reset-iteration-state",
    ]
    result = subprocess.run(command, capture_output=True, text=True, check=False)
    if result.returncode:
        print(result.stdout)
        print(result.stderr, file=sys.stderr)
        print(f"- ERROR: 新迭代初始化失败；原状态已归档到 {archive}", file=sys.stderr)
        return result.returncode
    print(f"Iteration archived at: {archive}")
    print("New iteration initialized at S0.")
    return 0


# Deliberately narrower than begin-iteration: an active restart must not call
# migrate/reset_base_state, copy memory, reset annotations, or touch business UI.
RESTART_OVERWRITE_PATHS = (
    "config/workflow.json", "config/requirement-analysis.json",
    "memory/loop-status.md", "memory/circuit-state.json",
)
RESTART_APPEND_PATHS = ("memory/stage-log.md", "memory/verification-log.md")
RESTART_CONTROL_PATHS = frozenset(RESTART_OVERWRITE_PATHS + RESTART_APPEND_PATHS)


def _restart_safe_path(project: Path, relative: str) -> Path:
    path = project / relative
    for part in (path, *path.parents):
        if part.is_symlink():
            raise ValueError(f"restart-active 拒绝符号链接控制路径：{relative}")
        if part == project:
            break
    path.resolve().relative_to(project)
    if path.exists() and not path.is_file():
        raise ValueError(f"restart-active 控制路径必须是普通文件：{relative}")
    return path


def _restart_atomic_write(path: Path, content: bytes, mode: int = 0o644) -> None:
    """The only overwrite primitive used by the restart transaction."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temporary = tempfile.mkstemp(prefix=path.name + ".restart-", dir=path.parent)
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(content)
            handle.flush()
            os.fsync(handle.fileno())
        os.chmod(temporary, mode)
        os.replace(temporary, path)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def _restart_append(path: Path, content: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("ab") as handle:
        handle.write(content)
        handle.flush()
        os.fsync(handle.fileno())


def _restart_protected_hashes(project: Path, archive: Path | None = None) -> dict[str, dict]:
    """Hash all non-control files, including inputs and pre-existing history.

    Tool caches and dependency trees are outside the business preservation
    contract. Symlinks are hashed as links and never traversed.
    """
    result: dict[str, dict] = {}
    def refuse_unreadable(error: OSError) -> None:
        raise error
    for directory, names, files in os.walk(project, followlinks=False, onerror=refuse_unreadable):
        base = Path(directory)
        names[:] = [name for name in names if name not in {".git", "node_modules", "__pycache__"}
                    and base / name != project / "tools"
                    and (archive is None or base / name != archive)]
        for name in files + [name for name in names if (base / name).is_symlink()]:
            path = base / name
            relative = path.relative_to(project).as_posix()
            if relative in RESTART_CONTROL_PATHS:
                continue
            result[relative] = {"sha256": snapshot_file_hash(path), "mode": path.lstat().st_mode & 0o7777}
    return result


def _restart_json_bytes(value: dict) -> bytes:
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def restart_active(args: argparse.Namespace) -> int:
    """Prepare S0 for an approved replacement baseline without rebuilding UI.

    This command never imports the baseline or approves a plan. Those actions
    remain owned by import_analysis.py and the normal S0-S9 stage commands.
    """
    lock_handle = None
    try:
        raw_project = Path(args.project).expanduser().absolute()
        # Resolve only after rejecting a symlink in the supplied project path.
        if any(part.is_symlink() for part in (raw_project, *raw_project.parents)):
            raise ValueError("restart-active 项目路径不允许符号链接")
        project = raw_project.resolve()
        if not project.is_dir():
            raise ValueError("restart-active 项目目录不存在")
        for relative in RESTART_CONTROL_PATHS:
            _restart_safe_path(project, relative)
        # The transaction directory is the sole new history subtree.
        for relative in (".loop-history", ".loop-history/restarts"):
            path = project / relative
            if path.is_symlink() or (path.exists() and not path.is_dir()):
                raise ValueError(f"restart-active 拒绝不安全历史目录：{relative}")
        if args.apply:
            # Lock an existing preserved marker, never create another lock
            # artifact. Different approval files must not race two restarts.
            import fcntl
            marker = _restart_safe_path(project, "project-version.json")
            lock_handle = marker.open("rb")
            try:
                fcntl.flock(lock_handle.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError as exc:
                raise ValueError("当前项目另有重接事务运行；未执行任何写入") from exc

        approved_by = args.approved_by.strip()
        reason = args.reason.strip()
        iteration_name = args.iteration_name.strip()
        if not approved_by or not reason or not iteration_name:
            raise ValueError("必须提供明确的 approved-by、reason 和 iteration-name")
        evidence_path = Path(args.approval_evidence).expanduser().absolute()
        if any(part.is_symlink() for part in (evidence_path, *evidence_path.parents)) or not evidence_path.is_file():
            raise ValueError("approval-evidence 必须是真实普通文件，不能为符号链接")
        evidence = evidence_path.read_bytes()
        if len(re.sub(r"\s", "", evidence.decode("utf-8"))) < 60:
            raise ValueError("approval-evidence 必须包含至少 60 个非空白字符的真实用户授权记录")
        expected_manifest = args.manifest_sha256.strip()
        if not re.fullmatch(r"[0-9a-f]{64}", expected_manifest):
            raise ValueError("manifest-sha256 必须是 64 位小写 SHA-256")

        # Import lazily; the official verifier is read-only and checks G1/G2/G3,
        # package contents, the current ledger reference and the fingerprint.
        sys.dont_write_bytecode = True
        from import_analysis import verify_package
        from project_versions import reference, validate_reference
        raw_package = Path(args.package).expanduser().absolute()
        if any(part.is_symlink() for part in (raw_package, *raw_package.parents)):
            raise ValueError("待接入包路径不允许符号链接")
        package = raw_package.resolve()
        verified = verify_package(package)
        if verified.manifest_sha256 != expected_manifest:
            raise ValueError("待接入包 manifest SHA-256 与预期不一致")
        old_ref = reference(project)
        new_ref = verified.handoff.get("project_version")
        if not isinstance(old_ref, dict) or not isinstance(new_ref, dict):
            raise ValueError("安全重接要求项目与新包均有 project-version 绑定")
        if any(not old_ref.get(key) or old_ref.get(key) != new_ref.get(key)
               for key in ("project_id", "version_id")):
            raise ValueError("待接入包必须与当前原型属于同一项目、同一版本")
        # version_id is an opaque ledger key (for example VERSION-001), not
        # the business label. Obtain that label through the official read-only
        # reference validator rather than deriving it from the key.
        version_record = validate_reference(new_ref, "analysis", approved=False)
        registry_label = version_record.get("label")
        if not isinstance(registry_label, str) or not registry_label.strip():
            raise ValueError("待接入包的版本台账缺少有效 label")
        version_label = verified.handoff.get("project", {}).get("version")
        if version_label is not None and version_label != registry_label:
            raise ValueError("待接入包的项目版本说明与 project-version 绑定不一致")

        workflow = load_json(project / "config/workflow.json")
        if workflow.get("workflow") != "prototype-loop" or not workflow.get("projectId"):
            raise ValueError("当前项目缺少有效 prototype-loop workflow/projectId")
        restart_id = hashlib.sha256(_restart_json_bytes({
            "projectId": workflow["projectId"], "version": old_ref["version_id"],
            "manifest": expected_manifest, "evidenceSha256": hashlib.sha256(evidence).hexdigest(),
        })).hexdigest()[:20]
        previous = workflow.get("restartProvenance", {})
        if previous.get("restartId") == restart_id:
            receipt_path = _restart_safe_path(project, str(previous.get("receipt") or ""))
            receipt = load_json(receipt_path)
            if receipt.get("status") == "applied" and receipt.get("restartId") == restart_id:
                print(json.dumps({"status": "already-applied", "restartId": restart_id,
                                  "receipt": str(receipt_path)}, ensure_ascii=False))
                return 0
            raise ValueError("已有重接来源但缺少成功回执，拒绝重复归档")
        if str(workflow.get("stage") or "").lower() not in {s.lower() for s in STAGES}:
            raise ValueError("restart-active 仅用于活动 S0-S9；终态仍使用 begin-iteration")
        old_analysis = load_json(project / ANALYSIS_CONFIG_PATH)
        if old_analysis.get("manifestSha256") == expected_manifest:
            raise ValueError("相同需求包无须重接；请继续当前迭代")

        # Only four small controls are backed up. Logs retain their original
        # prefix in place and record a length/hash for truncation on rollback.
        originals: dict[str, tuple[bytes | None, int]] = {}
        for relative in RESTART_OVERWRITE_PATHS:
            path = project / relative
            content = path.read_bytes() if path.exists() else None
            if content is not None and len(content) > 1024 * 1024:
                raise ValueError(f"控制文件超过最小事务大小上限：{relative}")
            originals[relative] = (content, path.stat().st_mode & 0o777 if path.exists() else 0o644)
        logs = {}
        for relative in RESTART_APPEND_PATHS:
            path = project / relative
            logs[relative] = {"exists": path.exists(), "bytes": path.stat().st_size if path.exists() else 0,
                              "sha256": file_sha256(path) if path.exists() else hashlib.sha256(b"").hexdigest()}
        protected = _restart_protected_hashes(project)
        archive = project / ".loop-history/restarts" / restart_id
        if archive.exists():
            raise ValueError("同授权与包的事务目录已存在但不是成功状态，请先检查其回滚回执")
        receipt_relative = (archive / "receipt.json").relative_to(project).as_posix()
        report = {"status": "dry-run", "restartId": restart_id, "project": str(project),
                  "package": str(package), "baselineId": verified.baseline_id,
                  "manifestSha256": expected_manifest, "projectVersion": old_ref,
                  "approvedBy": approved_by, "approvalEvidence": str(evidence_path),
                  "approvalEvidenceSha256": hashlib.sha256(evidence).hexdigest(),
                  "reason": reason, "iterationName": iteration_name,
                  "overwritePaths": list(RESTART_OVERWRITE_PATHS),
                  "appendOnlyPaths": list(RESTART_APPEND_PATHS),
                  "protectedFileCount": len(protected), "receipt": receipt_relative,
                  "next": "官方 import-analysis 后依序 S0-S9；S2 仍须新计划授权，不继承旧 pass"}
        if not args.apply:
            print(json.dumps(report, ensure_ascii=False, indent=2))
            return 0

        # All validation precedes the first mutation. Do not silently reuse a
        # changed approval file or a concurrently changed control/log prefix.
        if evidence_path.read_bytes() != evidence or _restart_protected_hashes(project) != protected:
            raise ValueError("授权依据或受保护文件并发变化，未执行重接")
        for relative, (content, _) in originals.items():
            path = project / relative
            if (path.read_bytes() if path.exists() else None) != content:
                raise ValueError(f"控制文件并发变化，未执行重接：{relative}")
        for relative, entry in logs.items():
            path = project / relative
            if (path.exists() != entry["exists"] or
                    (path.exists() and file_sha256(path) != entry["sha256"])):
                raise ValueError(f"日志并发变化，未执行重接：{relative}")
        archive.mkdir(parents=True, exist_ok=False)
        receipt = {**report, "status": "prepared", "createdAt": datetime.now().astimezone().isoformat(),
                   "supersededIteration": {**workflow.get("currentIteration", {}), "status": "superseded"},
                   "originalStage": workflow.get("stage"), "appendRollback": logs,
                   "protectedHashes": protected, "originalControls": {}}
        for relative, (content, mode) in originals.items():
            receipt["originalControls"][relative] = {"exists": content is not None, "mode": mode,
                "sha256": hashlib.sha256(content).hexdigest() if content is not None else None}
        write_json(archive / "receipt.json", receipt)
        changed = False
        try:
            for relative, (content, mode) in originals.items():
                if content is not None:
                    _restart_atomic_write(archive / "controls" / relative, content, mode)
            updated = dict(workflow)
            updated.update(stage="s0", stages={stage.lower(): "pending" for stage in STAGES},
                           frozenArtifacts={}, verificationEpoch=restart_id[:16])
            # Drop all old approval/deliverable/confirmation fields, not just
            # planConfirmed, so none can validate against the replacement.
            updated["currentIteration"] = {"name": iteration_name, "status": "draft",
                "planConfirmed": False, "projectRulesWritten": False, "memoryInitialized": False,
                "requestedDeliverables": {key: workflow.get("currentIteration", {}).get(
                    "requestedDeliverables", {}).get(key) is True
                    for key in ("interactionDoc", "annotations")}}
            updated["restartProvenance"] = {"restartId": restart_id, "receipt": receipt_relative,
                "expectedManifestSha256": expected_manifest, "baselineId": verified.baseline_id}
            outputs = {
                "config/workflow.json": _restart_json_bytes(updated),
                "config/requirement-analysis.json": _restart_json_bytes({"schemaVersion": 1,
                    "mode": "none", "status": "not-imported", "pendingManifestSha256": expected_manifest,
                    "pendingBaselineId": verified.baseline_id}),
                "memory/circuit-state.json": _restart_json_bytes({"threshold": 3, "failures": []}),
                "memory/loop-status.md": ("# Loop 状态\n\n当前阶段：S0。已按明确授权重接准备，旧轮为 superseded。\n"
                    "业务文件和旧输入包保持原位；新包尚未导入，计划尚未重新批准。\n"
                    f"事务回执：{receipt_relative}\n").encode("utf-8"),
            }
            changed = True
            for relative, content in outputs.items():
                _restart_atomic_write(project / relative, content, originals[relative][1])
            ts = datetime.now().isoformat(timespec="seconds")
            entries = []
            for stage in STAGES:
                entries.append(f"\ndate: {ts}\nwriter: tools/loop_run.py\nrecord_id_version: project-salted-v2\n"
                    f"record_id: {_record_id(project, stage, ts)}\npreflight_result_hash: none\nstage: {stage}\n"
                    f"stage_name: {STAGE_NAMES[stage]}\ninput_artifacts: {verified.baseline_id}\n"
                    f"output_artifacts: {receipt_relative}\npreflight: none\ngate_result: invalidated\n"
                    f"decision: restart-active {restart_id}; old iteration superseded\nnext_stage: {stage}\n"
                    f"blocked_by: 新包正式导入及 S0-S9 门禁\nnotes: {reason.replace(chr(10), ' ')}\n")
            _restart_append(project / "memory/stage-log.md", "".join(entries).encode("utf-8"))
            _restart_append(project / "memory/verification-log.md",
                            f"\n<!-- verification-epoch: {restart_id[:16]} -->\n".encode("utf-8"))
            if _restart_protected_hashes(project, archive) != protected:
                raise ValueError("受保护业务、inputs 或既有 history 哈希发生变化")
            receipt.update(status="applied", protectedFilesUnchanged=True,
                           appliedAt=datetime.now().astimezone().isoformat())
            write_json(archive / "receipt.json", receipt)
        except Exception as exc:
            rollback_errors = []
            if changed:
                # Restore via the primitive's original implementation, separate
                # from transaction fault injection at the write wrapper.
                for relative, (content, mode) in originals.items():
                    try:
                        path = project / relative
                        if content is None:
                            path.unlink(missing_ok=True)
                        else:
                            fd, temporary = tempfile.mkstemp(dir=path.parent, prefix=path.name + ".restore-")
                            try:
                                with os.fdopen(fd, "wb") as handle:
                                    handle.write(content); handle.flush(); os.fsync(handle.fileno())
                                os.chmod(temporary, mode)
                                os.replace(temporary, path)
                            finally:
                                if os.path.exists(temporary): os.unlink(temporary)
                    except Exception as failure:
                        rollback_errors.append(f"{relative}: {failure}")
                for relative, entry in logs.items():
                    try:
                        path = project / relative
                        if path.exists():
                            with path.open("r+b") as handle:
                                if hashlib.sha256(handle.read(entry["bytes"])).hexdigest() != entry["sha256"]:
                                    raise ValueError("原日志前缀被并发改写，拒绝截断")
                                handle.truncate(entry["bytes"]); handle.flush(); os.fsync(handle.fileno())
                            if not entry["exists"]: path.unlink()
                        elif entry["exists"]:
                            raise ValueError("原日志被删除")
                    except Exception as failure:
                        rollback_errors.append(f"{relative}: {failure}")
            try:
                protected_after = _restart_protected_hashes(project, archive)
                if protected_after != protected:
                    differences = [key for key in sorted(set(protected) | set(protected_after))
                                   if protected.get(key) != protected_after.get(key)]
                    rollback_errors.append("受保护文件发生变化；未擅自恢复业务文件：" + ", ".join(differences[:20]))
            except Exception as failure:
                rollback_errors.append(f"受保护文件回滚后核验失败：{failure}")
            receipt.update(status="rollback-incomplete" if rollback_errors else "rolled-back",
                           error=str(exc), rollbackErrors=rollback_errors)
            write_json(archive / "receipt.json", receipt)
            raise ValueError(f"重接失败，已尝试恢复；回执 {receipt_relative}；{exc}；回滚错误 {rollback_errors}") from exc
        print(json.dumps({**report, "status": "applied", "protectedFilesUnchanged": True}, ensure_ascii=False, indent=2))
        return 0
    except Exception as exc:
        print(f"- ERROR: restart-active: {exc}", file=sys.stderr)
        return 1
    finally:
        if lock_handle is not None:
            lock_handle.close()


def normalize_stage(value: str) -> str:
    value = value.strip().upper()
    if value.startswith("S") and value[1:].isdigit():
        stage = f"S{int(value[1:])}"
    elif value.isdigit():
        stage = f"S{int(value)}"
    else:
        stage = value
    if stage not in STAGES:
        raise argparse.ArgumentTypeError(f"unknown stage: {value}")
    return stage


def run_preflight(project: Path, gate: str, timeout: int = 60, completing_stage: str | None = None) -> tuple[bool, str, str]:
    script = project / "tools" / "loop_preflight.py"
    command = [sys.executable, str(script), str(project), "--stage", gate]
    if completing_stage:
        command += ["--completing-stage", completing_stage]
    if not script.exists():
        output = "- ERROR: 预检脚本缺失：tools/loop_preflight.py"
        return False, " ".join(command), output
    try:
        result = subprocess.run(command, capture_output=True, text=True, check=False, timeout=timeout)
    except subprocess.TimeoutExpired:
        output = f"- ERROR: 预检脚本执行超时（>{timeout}s）：tools/loop_preflight.py --stage {gate}"
        return False, " ".join(command), output
    output = (result.stdout + result.stderr).strip()
    if result.returncode != 0 and "- ERROR:" not in output:
        detail = output.splitlines()[0] if output else "无输出"
        output = f"- ERROR: 预检脚本执行失败：{detail}"
    return result.returncode == 0, " ".join(command), output


def parse_preflight_errors(output: str) -> list[str]:
    errors = []
    for raw_line in output.splitlines():
        line = raw_line.strip()
        if line.startswith("- ERROR:"):
            errors.append(line.removeprefix("- ERROR:").strip())
    return errors


def classify_error(error: str) -> tuple[str, str, str]:
    """Return owner, summary, suggested action for a technical preflight error."""
    if any(
        marker in error
        for marker in [
            "PM 计划",
            "计划未标记",
            "计划门禁缺少",
            "计划审批",
            "approve-plan",
            "当前迭代名称未确认",
            "project-startup-plan",
            "启动规划",
        ]
    ):
        return (
            "pm",
            "计划确认不完整",
            "确认启动规划和 CLAUDE.md 后，让总控运行 approve-plan，明确记录本轮名称、确认人和当前会话确认依据。",
        )
    if any(marker in error for marker in ["field-map", "字段映射", "FLD-"]):
        return (
            "agent",
            "字段级资料未完成",
            "导入模式先核对冻结基线与物化结果；事实缺口回需求分析 Loop，不直接改写冻结字段。非导入模式按已确认资料补齐字段映射。",
        )
    if any(marker in error for marker in ["项目记忆基线", "memory/project.md", "decisions.md"]):
        return (
            "agent",
            "项目记忆未更新到当前迭代",
            "让 Agent 根据已冻结的启动规划更新 memory/project.md、memory/business-rules.md、memory/source-materials.md、memory/field-map.md 和 docs/decisions.md。",
        )
    if any(marker in error for marker in ["source-materials", "SRC-"]):
        return (
            "agent",
            "资料来源未整理",
            "让 Agent 把输入资料、文档、截图、历史项目和口述内容整理为 SRC-* 来源记录。",
        )
    if any(
        marker in error
        for marker in [
            "业务流程图",
            "时序交互图",
            "关联系统展示",
            "data-flow-",
            "data-sequence-",
            "data-related-system",
            "已停用的 ProcessOn",
        ]
    ):
        return (
            "agent",
            "交付图页面未完成",
            "让 S7 prototype-builder 基于项目记忆生成本地 HTML 业务流程图和时序交互图；有关联系统时同步生成关联系统展示，否则保留明确空态。",
        )
    if any(marker in error for marker in ["interaction.html", "交互说明"]):
        return (
            "agent",
            "交互说明未生成",
            "让 Agent 基于已验证原型、验收映射和标注内容生成 docs/interaction.html。",
        )
    if any(marker in error for marker in ["task-plan", "execution-steps", "acceptance-map", "执行步骤", "验收映射"]):
        return (
            "agent",
            "任务拆分或验收映射不完整",
            "让 Agent 重新执行 S6 拆分，补齐 task-plan、execution-steps 和 acceptance-map。",
        )
    if any(marker in error for marker in ["final 交付快照", "final-snapshot", "重新运行 final"]):
        return (
            "system",
            "final 状态已失效",
            "当前文件已晚于最后一次 final pass 或快照不一致，请重新运行 final 预检并重新完成 S9。",
        )
    if any(marker in error for marker in ["阶段状态不一致", "阶段日志", "预检命令", "workflow.json", "stage-log"]):
        return (
            "system",
            "阶段状态不一致",
            "使用 tools/loop_run.py complete 重新推进阶段，不要手写 stage-log 或 workflow.json。",
        )
    if any(marker in error for marker in ["verification-log", "验证记录", "Evidence", "Result=pass"]):
        return (
            "verifier",
            "验证证据不可信",
            "让 Agent 重新运行对应验证，写入明确的本地命令、浏览器检查和通过证据。",
        )
    if any(marker in error for marker in ["node_modules", "package.json", "package-lock.json", "playwright-report", "test-results", "交付目录"]):
        return (
            "cleanup",
            "交付目录包含不应交付的依赖或测试产物",
            "清理 node_modules、package.json、package-lock.json、playwright-report 或 test-results，除非项目明确允许依赖。",
        )
    if any(marker in error for marker in ["占位", "内容过短", "待补充", "缺失标准文件", "缺失"]):
        return (
            "agent",
            "关键文件缺失或仍是模板内容",
            "让 Agent 补齐对应文件内容，不能用模板占位进入下一阶段。",
        )
    if "熔断" in error:
        return (
            "pm",
            "自动修复已触发熔断",
            "请决定继续修复、回到拆分、回到需求确认，或终止当前 loop。",
        )
    return (
        "agent",
        "存在未分类阻塞项",
        "让 Agent 查看技术错误原文并补齐对应产物。",
    )



def suggest_backflow(error: str) -> tuple[str, str, str] | None:
    """Return target stage, owner, and reason for deterministic PM-readable backflow.

    This is advisory only. It does not mutate workflow state and does not replace
    preflight gates.
    """
    if any(marker in error for marker in ["PM 计划", "project-startup-plan", "启动规划", "当前迭代名称未确认"]):
        return ("S1", STAGE_DISPATCH["S1"]["owner"], "补齐或重新确认启动规划")
    if any(marker in error for marker in ["CLAUDE.md", "项目级执行规则", "计划门禁"]):
        return ("S2", STAGE_DISPATCH["S2"]["owner"], "重写项目级执行规则并复核计划门禁")
    if any(marker in error for marker in ["field-map", "字段映射", "FLD-", "source-materials", "SRC-", "项目记忆基线", "memory/project.md", "business-rules", "decisions.md"]):
        return ("S3", STAGE_DISPATCH["S3"]["owner"], "补项目记忆、资料来源或字段事实")
    if any(marker in error for marker in ["tools/loop_preflight.py", "tools/loop_run.py", "缺失标准文件", "标准原型项目结构"]):
        if "project-structure" in error:
            return ("S5", STAGE_DISPATCH["S5"]["owner"], "重新读取真实项目结构")
        return ("S4", STAGE_DISPATCH["S4"]["owner"], "修复或迁移标准项目结构")
    if any(marker in error for marker in ["project-structure", "项目结构"]):
        return ("S5", STAGE_DISPATCH["S5"]["owner"], "重新生成结构摘要")
    if any(
        marker in error
        for marker in [
            "业务流程图",
            "时序交互图",
            "关联系统展示",
            "data-flow-",
            "data-sequence-",
            "data-related-system",
            "已停用的 ProcessOn",
        ]
    ):
        return ("S7", STAGE_DISPATCH["S7"]["owner"], "生成或修复本地 HTML 交付图页面")
    if any(marker in error for marker in ["task-plan", "execution-steps", "acceptance-map", "执行步骤", "验收映射", "步骤 ID"]):
        return ("S6", STAGE_DISPATCH["S6"]["owner"], "修订拆分颗粒度和验收映射")
    if any(marker in error for marker in ["data-anno", "锚点", "target", "change-log"]):
        return ("S7", STAGE_DISPATCH["S7"]["owner"], "修复实现、源码锚点或单步变更记录")
    if any(marker in error for marker in ["verification-log", "验证记录", "Evidence", "Result=pass"]):
        if any(marker in error for marker in ["global", "全局", "Scope: global"]):
            return ("S8", STAGE_DISPATCH["S8"]["owner"], "重跑全局验证并更新验收结果")
        return ("S7", STAGE_DISPATCH["S7"]["owner"], "重跑单步验证并补证据")
    if any(marker in error for marker in ["annotation-prompt", "annotation-coverage", "interaction.html", "annotations.js", "标注", "sourceRefs", "fieldRefs", "final 交付快照", "final-snapshot", "重新运行 final"]):
        return ("S9", STAGE_DISPATCH["S9"]["owner"], "重新生成标注提示词、覆盖清单或重跑收尾终检")
    if "熔断" in error:
        return ("PM", "PM", "暂停自动重试并选择继续、回流或终止")
    return None


def collect_backflows(errors: list[str]) -> list[tuple[str, str, str]]:
    out: list[tuple[str, str, str]] = []
    seen: set[tuple[str, str, str]] = set()
    for error in errors:
        item = suggest_backflow(error)
        if item and item not in seen:
            out.append(item)
            seen.add(item)
    return out

def current_stage_label(workflow: dict) -> str:
    raw_stage = str(workflow.get("stage") or "unknown")
    stage = raw_stage.upper()
    if stage.startswith("S") and stage[1:].isdigit():
        return f"{stage} {STAGE_NAMES.get(stage, '')}".strip()
    return stage


def has_blocking_status(project: Path) -> bool:
    path = project / "memory" / "loop-status.md"
    if not path.exists():
        return False
    text = read_text(path)
    return "- 是否可继续：不能继续" in text or "## 阻塞原因" in text


def write_loop_status(
    project: Path,
    *,
    title: str,
    passed: bool | None,
    gate: str | None = None,
    stage: str | None = None,
    output: str = "",
    next_step: str = "",
) -> None:
    workflow = load_json(project / "config" / "workflow.json")
    errors = parse_preflight_errors(output)
    grouped: dict[str, list[tuple[str, str, str]]] = {}
    seen_actions: set[tuple[str, str, str]] = set()
    for error in errors:
        owner, summary, action = classify_error(error)
        action_key = (owner, summary, action)
        if action_key not in seen_actions:
            grouped.setdefault(owner, []).append((summary, action, error))
            seen_actions.add(action_key)

    dirty_errors = final_dirty_errors(project)
    if dirty_errors and passed is None:
        passed = False
        errors.extend(dirty_errors)
        for error in dirty_errors:
            owner, summary, action = classify_error(error)
            action_key = (owner, summary, action)
            if action_key not in seen_actions:
                grouped.setdefault(owner, []).append((summary, action, error))
                seen_actions.add(action_key)
    status_text = "未运行门禁" if passed is None else ("可以继续" if passed else "不能继续")
    lines = [
        "# Loop 状态",
        "",
        f"- 更新时间：{datetime.now().isoformat(timespec='seconds')}",
        f"- 项目目录：`{project}`",
        f"- 当前阶段：{current_stage_label(workflow)}",
        f"- 本次检查：{title}",
        f"- 检查门禁：{gate or 'none'}",
        f"- 阶段操作：{stage or 'none'}",
        f"- 是否可继续：{status_text}",
        "",
    ]

    if passed:
        lines.extend(
            [
                "## 下一步",
                "",
                next_step or "当前检查已通过，可以进入下一步。",
                "",
            ]
        )
    elif errors:
        lines.extend(["## 阻塞原因", ""])
        for owner, items in grouped.items():
            lines.append(f"### {OWNER_ACTIONS.get(owner, owner)}")
            lines.append("")
            for index, (summary, action, _) in enumerate(items, start=1):
                lines.append(f"{index}. {summary}")
                lines.append(f"   - 建议处理：{action}")
            lines.append("")
        backflows = collect_backflows(errors)
        if backflows:
            lines.extend(["## 回流建议", ""])
            for target_stage, owner, reason in backflows:
                if target_stage in STAGE_NAMES:
                    lines.append(f"- {target_stage} {STAGE_NAMES[target_stage]}：{reason}（owner: `{owner}`）")
                else:
                    lines.append(f"- {target_stage}：{reason}（owner: `{owner}`）")
            lines.append("")
        lines.extend(["## 技术错误原文", ""])
        for error in errors:
            lines.append(f"- {error}")
        lines.append("")
    else:
        lines.extend(
            [
                "## 当前状态",
                "",
                next_step or "尚未运行具体门禁。请根据当前阶段运行对应检查。",
                "",
            ]
        )

    path = project / "memory" / "loop-status.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


def stage_index(stage: str) -> int:
    return int(stage[1:])


def expected_prior_stages(stage: str) -> list[str]:
    index = stage_index(stage)
    if index <= 0:
        return []
    return [f"S{i}" for i in range(index)]


def workflow_stages(workflow: dict) -> dict:
    stages = workflow.setdefault("stages", {})
    for stage in STAGES:
        stages.setdefault(stage.lower(), "pending")
    return stages


def ensure_prior_completed(project: Path, stage: str) -> list[str]:
    workflow = load_json(project / "config" / "workflow.json")
    stages = workflow_stages(workflow)
    missing = []
    for prior in expected_prior_stages(stage):
        if stages.get(prior.lower()) != "completed":
            missing.append(prior)
    return missing


def current_workflow_stage(project: Path) -> str:
    workflow = load_json(project / "config" / "workflow.json")
    return str(workflow.get("stage") or "").strip().lower()


def project_record_salt(project: Path) -> str:
    """Project-scoped salt for stage-log record ids.

    This is not a cryptographic secret; it prevents a record copied from another
    project or a legacy stage+date-only hash from validating as the current
    project's script-written record.
    """
    for relative_path in [Path("config/project.json"), Path("config/workflow.json")]:
        data = load_json(project / relative_path)
        for key in ["projectId", "annotationProjectId", "id"]:
            value = data.get(key)
            if value:
                return str(value)
    return "missing-project-id"


def expected_current_stage_values(stage: str) -> set[str]:
    return {stage.lower()}


def stage_is_ready_to_complete(project: Path, stage: str) -> bool:
    current = current_workflow_stage(project)
    return current in expected_current_stage_values(stage)


def _record_id(project: Path, stage: str, ts: str) -> str:
    return hashlib.sha256(f"{project_record_salt(project)}:{stage}:{ts}".encode()).hexdigest()[:12]


def _preflight_hash(output: str) -> str:
    return hashlib.sha256(output.encode()).hexdigest()[:16] if output and output != "none" else "none"


def append_stage_log(
    project: Path,
    stage: str,
    preflight_command: str,
    gate_result: str,
    decision: str,
    input_artifacts: str,
    output_artifacts: str,
    blocked_by: str,
    notes: str,
    preflight_output: str = "",
) -> None:
    path = project / "memory" / "stage-log.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        path.write_text("# 阶段日志\n\n## History\n", encoding="utf-8")
    ts = datetime.now().isoformat(timespec="seconds")
    entry = (
        "\n"
        f"date: {ts}\n"
        "writer: tools/loop_run.py\n"
        "record_id_version: project-salted-v2\n"
        f"record_id: {_record_id(project, stage, ts)}\n"
        f"preflight_result_hash: {_preflight_hash(preflight_output)}\n"
        f"stage: {stage}\n"
        f"stage_name: {STAGE_NAMES[stage]}\n"
        f"input_artifacts: {input_artifacts or 'none'}\n"
        f"output_artifacts: {output_artifacts or 'none'}\n"
        f"preflight: {preflight_command or 'none'}\n"
        f"gate_result: {gate_result}\n"
        f"decision: {decision}\n"
        f"next_stage: {NEXT_STAGE[stage]}\n"
        f"blocked_by: {blocked_by or 'none'}\n"
        f"notes: {notes or 'none'}\n"
    )
    with path.open("a", encoding="utf-8") as handle:
        handle.write(entry)


def mark_workflow_stage(project: Path, stage: str, status: str) -> None:
    path = project / "config" / "workflow.json"
    workflow = load_json(path)
    stages = workflow_stages(workflow)
    stages[stage.lower()] = status
    workflow["stage"] = stage.lower() if status != "completed" else NEXT_STAGE[stage].lower()
    write_json(path, workflow)


def rollback_workflow_stage(project: Path, stage: str) -> bool:
    """Reset workflow.stage to the given stage so it can be re-completed.

    Returns True if a rollback was performed, False if the stage was already current.
    """
    current = current_workflow_stage(project)
    if current == stage.lower():
        return False
    path = project / "config" / "workflow.json"
    workflow = load_json(path)
    stages = workflow_stages(workflow)
    # Mark the target stage as no-longer-completed so it can be re-done.
    stages[stage.lower()] = "pending"
    workflow["stage"] = stage.lower()
    write_json(path, workflow)
    return True


def reopen_stage(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    stage = normalize_stage(args.stage)
    current = current_workflow_stage(project)
    if stage not in {"S6", "S7"} or current not in {"s6", "s7", "s8", "s9", "none"}:
        print("- ERROR: reopen 仅允许已到实施区段的项目回 S6/S7")
        return 1
    if not args.reason.strip() or (current != "none" and STAGES.index(stage) > STAGES.index(current.upper())):
        print("- ERROR: reopen 不允许向前跳阶段，且必须提供原因")
        return 1
    from project_versions import register_change, VersionError
    try:
        register_change(project, getattr(args, "change_id", None), "product", args.reason,
                        str(project / "memory/change-log.md"), [stage])
    except VersionError as exc:
        print(f"- ERROR: {exc}")
        return 1
    path = project / "config/workflow.json"
    value = load_json(path)
    value["stage"] = stage.lower()
    for affected in STAGES[STAGES.index(stage):]:
        workflow_stages(value)[affected.lower()] = "pending"
    value["verificationEpoch"] = hashlib.sha256((datetime.now().isoformat() + args.reason + os.urandom(16).hex()).encode()).hexdigest()[:16]
    value.setdefault("reopens", []).append({"from": current, "to": stage.lower(), "reason": args.reason, "at": datetime.now().isoformat()})
    # Keep historical evidence; the new epoch prevents its reuse.
    write_json(path, value)
    print(f"Reopened {stage}; downstream verification invalidated.")
    return 0


def record_verification(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    import importlib.util
    spec = importlib.util.spec_from_file_location("verification_gate", project / "tools/loop_preflight.py")
    gate = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gate)
    record = load_json(Path(args.record_json))
    required = {"Step", "Scope", "Result", "Local URL / File", "Tool", "Command / Check", "Passed", "Failed", "Evidence", "Consecutive Failures"}
    if not required.issubset(record) or record["Scope"] not in {"step", "diagram", "global"} or record["Result"] not in {"pass", "fail"}:
        print("- ERROR: 必须提供完整的新验证记录 JSON；不接受旧日志批量盖章")
        return 1
    if any("\n" in str(v) or "\r" in str(v) for v in record.values()):
        return 1
    content, epoch = gate.verification_binding(project)
    record.update({"Content Digest": content, "Verification Epoch": epoch})
    # 解析器以 Step 作为一条记录的起点；调用方传入的 JSON 键序不可控，
    # 这里统一重排为规范顺序，避免 Tool/Command 落到上一条记录里。
    ordered_keys = ["Step", "Scope", "Result", "Local URL / File", "Tool", "Command / Check",
                    "Passed", "Failed", "Evidence", "Consecutive Failures", "Next Action",
                    "Visible Elements", "Content Digest", "Verification Epoch"]
    ordered = [(key, record[key]) for key in ordered_keys if key in record]
    ordered.extend((key, value) for key, value in record.items() if key not in ordered_keys)
    path = project / "memory/verification-log.md"
    with path.open("a", encoding="utf-8") as handle:
        handle.write("\n## Fresh verification assertion\n" + "".join(f"- {k}: {v}\n" for k, v in ordered))
    print("Verification assertion recorded for current content; caller remains responsible for actual checks.")
    return 0


def complete_stage(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    stage = normalize_stage(args.stage)
    force = getattr(args, "force", False)

    if args.allow_missing_prior:
        output = "- ERROR: --allow-missing-prior 已停用；项目必须从 S0 开始按顺序推进，不能跳过前置阶段。"
        write_loop_status(
            project,
            title=f"完成 {stage}",
            passed=False,
            stage=stage,
            output=output,
            next_step="请按顺序完成前置阶段，不要跳过状态机。",
        )
        print(output)
        return 1

    if not stage_is_ready_to_complete(project, stage):
        if force:
            current = current_workflow_stage(project) or "unknown"
            expected_current = NEXT_STAGE[stage].lower()
            if current != expected_current:
                output = (
                    f"- ERROR: --force 只能重做当前阶段的前一阶段；"
                    f"当前 workflow.stage={current}，允许重做的阶段应推进到 {current}，不能重做 {stage}。"
                )
                write_loop_status(
                    project,
                    title=f"完成 {stage}",
                    passed=False,
                    stage=stage,
                    output=output,
                    next_step="请只回退一个阶段；如需更早阶段，先明确记录范围变更并重新走对应流程。",
                )
                print(output)
                return 1
            print(f"Rechecking {stage} without changing workflow; use reopen for repairs.")
        else:
            current = current_workflow_stage(project) or "unknown"
            output = f"- ERROR: 当前 workflow.stage={current}，不能完成 {stage}。如需回退并重新完成，请使用 --force。"
            write_loop_status(
                project,
                title=f"完成 {stage}",
                passed=False,
                stage=stage,
                output=output,
                next_step="请查看 config/workflow.json 的当前阶段，或使用 --force 回退并重新完成。",
            )
            print(output)
            return 1

    missing = ensure_prior_completed(project, stage)
    if missing:
        output = f"- ERROR: 前置阶段未完成：{', '.join(missing)}"
        write_loop_status(
            project,
            title=f"完成 {stage}",
            passed=False,
            stage=stage,
            output=output,
            next_step="请先按顺序完成前置阶段，再重新运行阶段完成命令。",
        )
        print(f"Cannot complete {stage}; prior stages are not completed: {', '.join(missing)}")
        return 1

    if stage in {"S1", "S2"}:
        startup_errors = validate_startup_plan(project)
        if startup_errors:
            output = "\n".join(f"- ERROR: {item}" for item in startup_errors)
            write_loop_status(
                project,
                title=f"完成 {stage}",
                passed=False,
                stage=stage,
                output=output,
                next_step="请在 S1 补齐 memory/project-startup-plan.md；S2 后该文件将冻结为只读溯源快照。",
            )
            print(output)
            return 1

    if stage == "S2":
        claude_errors = validate_claude_rules(project)
        if claude_errors:
            output = "\n".join(f"- ERROR: {item}" for item in claude_errors)
            write_loop_status(
                project,
                title=f"完成 {stage}",
                passed=False,
                stage=stage,
                output=output,
                next_step="请根据已确认的 memory/project-startup-plan.md 写入项目级 CLAUDE.md，再重新完成 S2。",
            )
            print(output)
            return 1
        approval_errors = validate_plan_approval(project)
        if approval_errors:
            output = "\n".join(f"- ERROR: {item}" for item in approval_errors)
            write_loop_status(
                project,
                title=f"完成 {stage}",
                passed=False,
                stage=stage,
                output=output,
                next_step=(
                    "PM 明确确认后运行 approve-plan，并提供本轮名称、确认人和确认依据，"
                    "再完成 S2。"
                ),
            )
            print(output)
            return 1

    if stage == "S3":
        memory_errors = validate_project_memory(project)
        if memory_errors:
            output = "\n".join(f"- ERROR: {item}" for item in memory_errors)
            write_loop_status(
                project,
                title=f"完成 {stage}",
                passed=False,
                stage=stage,
                output=output,
                next_step="请基于 S1 启动规划和 S2 CLAUDE.md 初始化 memory/project.md、business-rules、source-materials、field-map 和 open-items。",
            )
            print(output)
            return 1

    gate = COMPLETION_GATES.get(stage)
    preflight_command = "none"
    output = ""
    if gate:
        passed, preflight_command, output = run_preflight(project, gate, completing_stage=stage)
        if not passed:
            append_stage_log(
                project,
                stage,
                preflight_command,
                "fail",
                f"{stage} blocked by preflight {gate}",
                args.input_artifacts,
                args.output_artifacts,
                f"preflight {gate}",
                output.splitlines()[0] if output else "preflight failed",
                preflight_output=output,
            )
            write_loop_status(
                project,
                title=f"完成 {stage}",
                passed=False,
                gate=gate,
                stage=stage,
                output=output,
                next_step="请先处理阻塞原因，再重新运行阶段完成命令。",
            )
            print(output)
            return 1

    # Write stage-log BEFORE advancing workflow stage (F20).
    # If the stage-log append fails, the workflow stage is unchanged and the
    # operation can be retried safely.
    reminder = STAGE_REMINDERS.get(NEXT_STAGE[stage], "")
    append_stage_log(
        project,
        stage,
        preflight_command,
        "pass",
        args.decision or f"{stage} completed",
        args.input_artifacts,
        args.output_artifacts,
        "none",
        args.notes,
        preflight_output=output,
    )
    if stage == "S2":
        approval = load_json(project / "config" / "workflow.json").get("currentIteration", {})
        mark_iteration_flags(project, status="active", confirmedAt=approval.get("pmApprovedAt"))
    if stage == "S3":
        mark_iteration_flags(project, memoryInitialized=True)
    if stage == "S9":
        write_final_snapshot(project)
    mark_workflow_stage(project, stage, "completed")
    next_step = f"{stage} 已完成。下一阶段：{NEXT_STAGE[stage]}。"
    if reminder:
        next_step += f" 注意：{reminder}"
    write_loop_status(
        project,
        title=f"完成 {stage}",
        passed=True,
        gate=gate,
        stage=stage,
        output=output,
        next_step=next_step,
    )
    print(f"Stage {stage} completed. Next stage: {NEXT_STAGE[stage]}")
    return 0


def approve_annotations(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    if not requested_deliverables(project)["annotations"]:
        print(
            "- ERROR: 本轮未明确请求标注。请先使用 request-deliverables "
            "--annotations 记录请求，再生成或回写标注。"
        )
        return 1
    stage = current_workflow_stage(project)
    if stage == "s9":
        print("- ERROR: 当前仍在 S9，请直接运行 complete --stage S9 完成首次 final。")
        return 1
    if stage != "none":
        print("- ERROR: approve-annotations 只用于项目进入终态后手工回写标注的复验。")
        return 1
    annotations = project / "annotations" / "annotations.js"
    if not annotations.exists() or re.sub(r"\s+", "", read_text(annotations)) in {
        "window.AnnotationData={};",
        "window.AnnotationData=window.AnnotationData||{};",
    }:
        print("- ERROR: annotations/annotations.js 仍为空，没有可批准的手工回写标注。")
        return 1
    passed, command, output = run_preflight(project, "final", completing_stage="S9")
    if not passed:
        write_loop_status(
            project,
            title="手工标注回写复验",
            passed=False,
            gate="final",
            stage="S9",
            output=output,
            next_step="修复标注数据、锚点或字段说明后重新运行 approve-annotations。",
        )
        print(output)
        return 1
    append_stage_log(
        project,
        "S9",
        command,
        "pass",
        "manual annotations approved and final revalidated",
        "annotations/annotations.js",
        "memory/final-snapshot.json",
        "none",
        args.notes,
        preflight_output=output,
    )
    write_final_snapshot(project)
    write_loop_status(
        project,
        title="手工标注回写复验",
        passed=True,
        gate="final",
        stage="S9",
        output=output,
        next_step="手工标注已通过 final，终态快照已刷新。",
    )
    print("Manual annotations approved. Final snapshot refreshed.")
    return 0



def dispatch(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    workflow = load_json(project / "config" / "workflow.json")
    raw_stage = str(workflow.get("stage") or "s0").strip().lower()
    if raw_stage == "none":
        payload = {
            "project": str(project),
            "stage": "none",
            "stageName": "终态",
            "owner": None,
            "skill": None,
            "contract": None,
            "supportSkills": [],
            "preflightStage": "final",
            "completeCommand": None,
            "checkCommand": "python3 tools/loop_run.py check . --preflight-stage final",
            "tokenPolicy": "final_snapshot_scoped",
            "finalDirty": final_dirty_report(project),
            "nextAction": "如果 finalDirty.dirty=true，回到 S9 重跑 final；否则 loop 已结束。",
        }
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0
    stage = raw_stage.upper()
    if stage not in STAGES:
        payload = {
            "project": str(project),
            "stage": raw_stage,
            "error": f"unknown workflow stage: {raw_stage}",
            "nextAction": "检查 config/workflow.json；所有项目必须从 S0 按顺序推进。",
        }
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 1
    info = dict(STAGE_DISPATCH[stage])
    gate = COMPLETION_GATES.get(stage)
    skill_source = info["skill"]
    contract_source = info["contract"]
    payload = {
        "project": str(project),
        "stage": stage.lower(),
        "stageName": STAGE_NAMES[stage],
        "owner": info["owner"],
        "skill": dispatch_resource_path(project, skill_source),
        "skillSource": skill_source,
        "skillAvailable": dispatch_resource_available(project, skill_source),
        "contract": dispatch_resource_path(project, contract_source),
        "contractSource": contract_source,
        "contractAvailable": dispatch_resource_available(project, contract_source),
        "supportSkills": info["supportSkills"],
        "preflightStage": gate,
        "completeCommand": f"python3 tools/loop_run.py complete . --stage {stage}",
        "checkCommand": f"python3 tools/loop_run.py check . --preflight-stage {gate}" if gate else None,
        "tokenPolicy": info["tokenPolicy"],
        "finalDirty": final_dirty_report(project),
        "nextAction": "读取 skill 和 contract 指向的项目内文件；完成本阶段产物后交回总控运行 complete。",
    }
    print(json.dumps(payload, ensure_ascii=False, indent=2))
    return 0


def status(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    workflow = load_json(project / "config" / "workflow.json")
    stages = workflow_stages(workflow)
    if not has_blocking_status(project):
        write_loop_status(
            project,
            title="查看状态",
            passed=None,
            output="",
            next_step="请根据当前阶段运行 `tools/loop_run.py check` 或让 Agent 继续处理阻塞项。",
        )
    print(json.dumps({"project": str(project), "stage": workflow.get("stage"), "stages": stages, "toolVersion": LOOP_TOOL_VERSION, "finalDirty": final_dirty_report(project)}, ensure_ascii=False, indent=2))
    return 0


def check(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    gate = args.preflight_stage
    passed, _, output = run_preflight(project, gate)
    write_loop_status(
        project,
        title=f"检查 {gate}",
        passed=passed,
        gate=gate,
        output=output,
        next_step=f"{gate} 检查已通过，可以继续对应阶段。" if passed else "请先处理阻塞原因，再继续下一阶段。",
    )
    print(output)
    return 0 if passed else 1


def report(args: argparse.Namespace) -> int:
    project = Path(args.project).expanduser().resolve()
    if not has_blocking_status(project):
        write_loop_status(
            project,
            title="生成报告",
            passed=None,
            output="",
            next_step="请查看本文件的当前阶段和建议动作。",
        )
    print(project / "memory" / "loop-status.md")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    subparsers = parser.add_subparsers(dest="command", required=True)

    reopen_parser = subparsers.add_parser("reopen", help="Reopen S6/S7 and invalidate downstream evidence")
    reopen_parser.add_argument("project")
    reopen_parser.add_argument("--stage", type=normalize_stage, required=True)
    reopen_parser.add_argument("--reason", required=True)
    reopen_parser.add_argument("--change-id")
    reopen_parser.set_defaults(func=reopen_stage)
    record_parser = subparsers.add_parser("record-verification", help="Append a fresh assertion bound to content and epoch")
    record_parser.add_argument("project")
    record_parser.add_argument("--record-json", required=True)
    record_parser.set_defaults(func=record_verification)

    status_parser = subparsers.add_parser("status", help="Print workflow status")
    status_parser.add_argument("project", nargs="?", default=".")
    status_parser.set_defaults(func=status)

    dispatch_parser = subparsers.add_parser("dispatch", help="Print current stage owner, contract, support skills and handoff commands")
    dispatch_parser.add_argument("project", nargs="?", default=".")
    dispatch_parser.set_defaults(func=dispatch)

    begin_parser = subparsers.add_parser(
        "begin-iteration",
        help="Archive a completed iteration, reset loop-owned state, and start again at S0",
    )
    begin_parser.add_argument("project", nargs="?", default=".")
    begin_parser.add_argument("--iteration-name", required=True)
    begin_parser.set_defaults(func=begin_iteration)

    restart_parser = subparsers.add_parser(
        "restart-active", help="Dry-run an approved minimal active-iteration restart; --apply writes controls only",
    )
    restart_parser.add_argument("project", nargs="?", default=".")
    restart_parser.add_argument("--iteration-name", required=True)
    restart_parser.add_argument("--reason", required=True)
    restart_parser.add_argument("--approved-by", required=True)
    restart_parser.add_argument("--approval-evidence", required=True)
    restart_parser.add_argument("--package", required=True)
    restart_parser.add_argument("--manifest-sha256", required=True)
    restart_parser.add_argument("--apply", action="store_true", help="Explicitly apply after successful read-only validation")
    restart_parser.set_defaults(func=restart_active)

    approval_parser = subparsers.add_parser(
        "approve-plan",
        help="Record explicit PM approval for the frozen S1 startup plan and S2 CLAUDE.md",
    )
    approval_parser.add_argument("project", nargs="?", default=".")
    approval_parser.add_argument("--iteration-name", required=True)
    approval_parser.add_argument("--approved-by", required=True)
    approval_parser.add_argument("--evidence", required=True)
    approval_parser.add_argument(
        "--with-interaction-doc",
        action="store_true",
        help="Explicitly request docs/interaction.html for this iteration (default: not requested)",
    )
    approval_parser.add_argument(
        "--with-annotations",
        action="store_true",
        help="Explicitly request the manual annotation prompt and coverage (default: not requested)",
    )
    approval_parser.add_argument(
        "--reapprove-existing",
        action="store_true",
        help="Explicitly record PM approval for an existing project already beyond S2 without changing its stage",
    )
    approval_parser.add_argument("--annotation-mode", choices=("prompt", "visible"), help="已授权标注交付：提示词或页面可查看")
    approval_parser.set_defaults(func=approve_plan)

    request_parser = subparsers.add_parser(
        "request-deliverables",
        help="Explicitly request optional documentation or annotation outputs after plan approval",
    )
    request_parser.add_argument("project", nargs="?", default=".")
    request_parser.add_argument("--interaction-doc", action="store_true")
    request_parser.add_argument("--annotations", action="store_true")
    request_parser.add_argument("--requested-by", required=True)
    request_parser.add_argument("--evidence", required=True)
    request_parser.add_argument("--annotation-mode", choices=("prompt", "visible"), help="已授权标注交付：提示词或页面可查看")
    request_parser.set_defaults(func=request_deliverables)

    annotations_parser = subparsers.add_parser(
        "approve-annotations",
        help="Revalidate manually written annotations and refresh the final snapshot",
    )
    annotations_parser.add_argument("project", nargs="?", default=".")
    annotations_parser.add_argument("--notes", default="")
    annotations_parser.set_defaults(func=approve_annotations)

    report_parser = subparsers.add_parser("report", help="Write PM-readable loop status")
    report_parser.add_argument("project", nargs="?", default=".")
    report_parser.set_defaults(func=report)

    check_parser = subparsers.add_parser("check", help="Run one preflight gate")
    check_parser.add_argument("project", nargs="?", default=".")
    check_parser.add_argument("--preflight-stage", choices=["s4", "s6", "s7", "s8", "s9", "final"], required=True)
    check_parser.set_defaults(func=check)

    complete_parser = subparsers.add_parser("complete", help="Complete a workflow stage")
    complete_parser.add_argument("project", nargs="?", default=".")
    complete_parser.add_argument("--stage", required=True, type=normalize_stage)
    complete_parser.add_argument("--input-artifacts", default="")
    complete_parser.add_argument("--output-artifacts", default="")
    complete_parser.add_argument("--decision", default="")
    complete_parser.add_argument("--notes", default="")
    complete_parser.add_argument("--allow-missing-prior", action="store_true")
    complete_parser.add_argument("--force", action="store_true", help="Rollback workflow stage and re-complete (e.g. to re-enter S7 from S8)")
    complete_parser.set_defaults(func=complete_stage)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
