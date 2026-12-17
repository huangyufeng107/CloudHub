---------------------- MODULE DeliveryApprovalOrder ----------------------
EXTENDS Naturals
VARIABLES kind, audits, channel, phase, targets, selected, snapshot, sourceRev,
          actor, rejectCount, approval, sent
vars == <<kind, audits, channel, phase, targets, selected, snapshot, sourceRev,
           actor, rejectCount, approval, sent>>
Kinds == {"intent","lowQuality"}
Actors == {"ownerSeat","tenantAdmin","otherSeat","foreignAdmin"}
Channels == {"internal","external"}
ReviewOn == audits[kind]
Init == /\ kind \in Kinds /\ audits \in [Kinds -> BOOLEAN] /\ channel \in Channels
        /\ phase = "awaitChoice" /\ targets = 0 /\ selected = 0 /\ snapshot = 0 /\ sourceRev = 1
        /\ actor = "ownerSeat" /\ rejectCount = 0 /\ approval = FALSE /\ sent = 0
SetRole == /\ \E a \in Actors: a # actor /\ actor' = a
           /\ UNCHANGED <<kind, audits, channel, phase, targets, selected, snapshot, sourceRev, rejectCount, approval, sent>>
ChangeEligibleLeads == /\ phase \in {"awaitChoice", "pending", "rejected"}
                       /\ sourceRev = 1 /\ sourceRev' = 2
                       /\ UNCHANGED <<kind, audits, channel, phase, targets, selected, snapshot, actor, rejectCount, approval, sent>>
SubmitForReview(selection) ==
  /\ actor = "ownerSeat" /\ ReviewOn /\ phase \in {"awaitChoice","rejected"} /\ rejectCount < 2
  /\ selection \in 1..2 /\ phase' = "pending" /\ selected' = selection /\ snapshot' = sourceRev
  /\ UNCHANGED <<kind, audits, channel, targets, sourceRev, actor, rejectCount, approval, sent>>
Reject ==
  /\ actor = "tenantAdmin" /\ ReviewOn /\ phase = "pending"
  /\ phase' = "rejected" /\ rejectCount' = rejectCount + 1
  /\ UNCHANGED <<kind, audits, channel, targets, selected, snapshot, sourceRev, actor, approval, sent>>
ApproveAndSend ==
  /\ actor = "tenantAdmin" /\ ReviewOn /\ phase = "pending" /\ selected > 0 /\ snapshot = sourceRev
  /\ sent = 0 /\ sent' = 1 /\ targets' = selected /\ phase' = "sent" /\ approval' = TRUE
  /\ UNCHANGED <<kind, audits, channel, selected, snapshot, sourceRev, actor, rejectCount>>
SendInternalWithoutReview(selection) ==
  /\ actor = "ownerSeat" /\ ~ReviewOn /\ channel = "internal" /\ phase = "awaitChoice"
  /\ selection \in 1..2 /\ sent = 0 /\ sent' = 1 /\ targets' = selection /\ phase' = "sent"
  /\ selected' = selection
  /\ UNCHANGED <<kind, audits, channel, snapshot, sourceRev, actor, rejectCount, approval>>
AutoSendExternalWithoutReview ==
  /\ ~ReviewOn /\ channel = "external" /\ phase = "awaitChoice" /\ sent = 0
  /\ sent' = 1 /\ targets' = 1 /\ phase' = "sent"
  /\ UNCHANGED <<kind, audits, channel, selected, snapshot, sourceRev, actor, rejectCount, approval>>
Next == SetRole \/ ChangeEligibleLeads \/ Reject \/ ApproveAndSend \/ AutoSendExternalWithoutReview
        \/ (\E selection \in 1..2: SubmitForReview(selection) \/ SendInternalWithoutReview(selection))
TypeOK == /\ kind \in Kinds /\ audits \in [Kinds -> BOOLEAN] /\ channel \in Channels
          /\ phase \in {"awaitChoice", "pending", "rejected", "sent"}
          /\ targets \in 0..2 /\ selected \in 0..2 /\ snapshot \in 0..2 /\ sourceRev \in 1..2
          /\ actor \in Actors /\ rejectCount \in 0..2 /\ approval \in BOOLEAN /\ sent \in 0..1
NoSendBeforeApproval == ReviewOn /\ sent = 1 => approval /\ phase = "sent"
PendingOrRejectedNeverSent == phase \in {"pending", "rejected"} => sent = 0 /\ ~approval
ApprovedOriginalTargets == approval => sent = 1 /\ selected = targets /\ snapshot = sourceRev
NoDuplicateSending == sent = 1 <=> phase = "sent"
DisabledExternalIsOne == ~ReviewOn /\ channel = "external" /\ sent = 1 => targets = 1
=============================================================================
