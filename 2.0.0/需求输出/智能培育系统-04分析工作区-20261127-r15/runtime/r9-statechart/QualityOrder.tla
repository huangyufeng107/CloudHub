------------------------- MODULE QualityOrder -------------------------
EXTENDS Naturals
VARIABLES phase, attempts, activeModel, frozen, linked, appEnabled, actor,
          stored, resultModel, resultAttempts
vars == <<phase, attempts, activeModel, frozen, linked, appEnabled, actor,
           stored, resultModel, resultAttempts>>
Actors == {"manager", "seat", "foreign"}
Outcomes == {"inspected", "notInspected"}
Init == /\ phase = "pending" /\ attempts = 0
        /\ activeModel = 1 /\ frozen = 0 /\ linked = FALSE /\ appEnabled = FALSE
        /\ actor = "manager" /\ stored = "none" /\ resultModel = 0 /\ resultAttempts = 0

SetRole == /\ \E a \in Actors: a # actor /\ actor' = a
           /\ UNCHANGED <<phase, attempts, activeModel, frozen, linked, appEnabled, stored, resultModel, resultAttempts>>
ConnectAgent == /\ actor = "manager" /\ ~appEnabled /\ appEnabled' = TRUE
                /\ UNCHANGED <<phase, attempts, activeModel, frozen, linked, actor, stored, resultModel, resultAttempts>>
ResolveAttribution == /\ actor = "manager" /\ ~linked /\ linked' = TRUE
                       /\ UNCHANGED <<phase, attempts, activeModel, frozen, appEnabled, actor, stored, resultModel, resultAttempts>>
SwitchModel == /\ actor = "manager" /\ activeModel = 1 /\ activeModel' = 2
               /\ UNCHANGED <<phase, attempts, frozen, linked, appEnabled, actor, stored, resultModel, resultAttempts>>
SubmitOrRetry ==
  /\ actor = "manager" /\ phase \in {"pending", "failed"} /\ stored = "none"
  /\ linked /\ appEnabled /\ attempts < 2
  /\ phase' = "submitted" /\ attempts' = attempts + 1 /\ frozen' = activeModel
  /\ UNCHANGED <<activeModel, linked, appEnabled, actor, stored, resultModel, resultAttempts>>
TimeoutOrMalformed ==
  /\ actor = "manager" /\ phase = "submitted" /\ stored = "none"
  /\ phase' = "failed"
  /\ UNCHANGED <<attempts, activeModel, frozen, linked, appEnabled, actor, stored, resultModel, resultAttempts>>
AcceptResult(callID, tenantID, modelVersion, outcome) ==
  /\ actor = "manager" /\ phase = "submitted" /\ stored = "none"
  /\ callID = "original" /\ tenantID = "own" /\ modelVersion = frozen
  /\ stored' = outcome /\ resultModel' = modelVersion /\ resultAttempts' = attempts
  /\ UNCHANGED <<phase, attempts, activeModel, frozen, linked, appEnabled, actor>>
GoodOrUnrelatedCallback ==
  \E c \in {"original", "other"}, t \in {"own", "other"}, v \in 1..2, o \in Outcomes:
    AcceptResult(c,t,v,o)
FailExecutionJournalAfterResult ==
  /\ actor = "manager" /\ phase = "submitted" /\ stored \in Outcomes
  /\ phase' = "failed"
  /\ UNCHANGED <<attempts, activeModel, frozen, linked, appEnabled, actor, stored, resultModel, resultAttempts>>
RecordOutcomeOrRecover ==
  /\ actor = "manager" /\ phase \in {"submitted", "failed"} /\ stored \in Outcomes
  /\ phase' = "succeeded"
  /\ UNCHANGED <<attempts, activeModel, frozen, linked, appEnabled, actor, stored, resultModel, resultAttempts>>
Next == SetRole \/ ConnectAgent \/ ResolveAttribution \/ SwitchModel \/ SubmitOrRetry
        \/ TimeoutOrMalformed \/ GoodOrUnrelatedCallback \/ FailExecutionJournalAfterResult \/ RecordOutcomeOrRecover
TypeOK == /\ phase \in {"pending", "submitted", "failed", "succeeded"}
          /\ attempts \in 0..2 /\ activeModel \in 1..2 /\ frozen \in 0..2
          /\ linked \in BOOLEAN /\ appEnabled \in BOOLEAN /\ actor \in Actors
          /\ stored \in Outcomes \cup {"none"} /\ resultModel \in 0..2 /\ resultAttempts \in 0..2
NoEarlySubmit == attempts > 0 => linked /\ appEnabled /\ frozen \in 1..2
NoFalseSuccess == phase = "succeeded" => stored \in Outcomes
NoRepeatAndFrozen == stored \in Outcomes => attempts = resultAttempts /\ resultModel = frozen
ResultNeedsAnAttempt == stored \in Outcomes => resultAttempts > 0
=============================================================================
