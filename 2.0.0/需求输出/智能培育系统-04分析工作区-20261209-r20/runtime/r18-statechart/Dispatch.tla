------------------- MODULE Dispatch -------------------
EXTENDS Naturals, FiniteSets
VARIABLES route, audit, stores, phase, count, sends, receipts
vars == <<route,audit,stores,phase,count,sends,receipts>>
Codes == {"A","B"}
Targets == Codes \cup {"HQ","APP"}
Init == /\ route \in {"stores","headquarters","app"}
        /\ audit \in BOOLEAN
        /\ stores \in {{},{"A"},Codes}
        /\ phase = "matched" /\ count = 0
        /\ sends = [t \in Targets |-> 0]
        /\ receipts = [t \in Targets |-> "none"]
Expected == IF stores = {} THEN {} ELSE
            CASE route = "stores" -> stores [] route = "headquarters" -> {"HQ"} [] OTHER -> {"APP"}
Hit == /\ phase = "matched" /\ count' = count + 1
       /\ phase' = IF stores = {} THEN "confirm" ELSE "precheck"
       /\ UNCHANGED <<route,audit,stores,sends,receipts>>
Duplicate == /\ count = 1 /\ UNCHANGED vars
Confirm == /\ phase = "confirm" /\ stores' \in {{"A"},Codes}
           /\ phase' = "precheck" /\ UNCHANGED <<route,audit,count,sends,receipts>>
Unverifiable == /\ phase = "precheck" /\ phase' = "reconcile"
                /\ UNCHANGED <<route,audit,stores,count,sends,receipts>>
Recheck == /\ phase = "reconcile" /\ phase' = "precheck" /\ UNCHANGED <<route,audit,stores,count,sends,receipts>>
Ready == /\ phase = "precheck" /\ stores # {} /\ phase' = IF audit THEN "review" ELSE "ready"
         /\ UNCHANGED <<route,audit,stores,count,sends,receipts>>
Approve == /\ phase = "review" /\ phase' = "approved" /\ UNCHANGED <<route,audit,stores,count,sends,receipts>>
RejectOrStale == /\ phase \in {"review","approved","ready"} /\ phase' = "reconcile"
                 /\ UNCHANGED <<route,audit,stores,count,sends,receipts>>
Submit == /\ phase = IF audit THEN "approved" ELSE "ready"
          /\ phase' = "submitted"
          /\ sends' = [t \in Targets |-> IF t \in Expected THEN 1 ELSE 0]
          /\ receipts' = [t \in Targets |-> IF t \in Expected THEN "pending" ELSE "none"]
          /\ UNCHANGED <<route,audit,stores,count>>
Callback(t,r) == /\ phase="submitted" /\ t \in Expected /\ receipts[t] \in {"pending","unknown"}
                 /\ r \in {"ok","failed","unknown"} /\ receipts' = [receipts EXCEPT ![t]=r]
                 /\ UNCHANGED <<route,audit,stores,count,phase,sends>>
Retry(t) == /\ phase="submitted" /\ t \in Expected /\ receipts[t]="failed" /\ sends[t]<2
            /\ sends'=[sends EXCEPT ![t]=@+1] /\ receipts'=[receipts EXCEPT ![t]="pending"]
            /\ UNCHANGED <<route,audit,stores,count,phase>>
Next == Hit \/ Duplicate \/ Confirm \/ Unverifiable \/ Recheck \/ Ready \/ Approve \/ RejectOrStale \/ Submit
        \/ (\E t \in Targets,r \in {"ok","failed","unknown"}:Callback(t,r)) \/ (\E t \in Targets:Retry(t))
OneItem == count = IF phase="matched" THEN 0 ELSE 1
PendingWithoutSend == (stores={} \/ phase#"submitted") => (\A t \in Targets:sends[t]=0 /\ receipts[t]="none")
SubmittedTargets == phase="submitted" => (stores#{} /\ {t \in Targets:sends[t]>0}=Expected)
ReceiptScope == \A t \in Targets: receipts[t]#"none" => t \in Expected /\ sends[t]>0
OneHeadquarters == (route="headquarters" /\ phase="submitted") => Expected={"HQ"} /\ stores#{} /\ sends["A"]=0 /\ sends["B"]=0
AppOnly == (route="app" /\ phase="submitted") => receipts["A"]="none" /\ receipts["B"]="none"
SafeRetry == [][\A t \in Targets: (sends'[t]>sends[t] /\ sends[t]>0) => receipts[t]="failed"]_vars
AuditBeforeSend == [][(phase#"submitted" /\ phase'="submitted" /\ audit) => phase="approved"]_vars
Spec == Init /\ [][Next]_vars
========================================================
