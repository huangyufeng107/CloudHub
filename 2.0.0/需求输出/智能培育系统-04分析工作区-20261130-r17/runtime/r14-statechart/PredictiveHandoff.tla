---- MODULE PredictiveHandoff ----
EXTENDS Naturals
VARIABLES callback, ai, cfg, route, sends
vars == <<callback, ai, cfg, route, sends>>
Init == /\ callback = "waiting" /\ ai = "waiting"
        /\ cfg \in BOOLEAN /\ route = "hold" /\ sends = 0
MatchingPredictive ==
  /\ callback = "waiting"
  /\ callback' \in {"yes", "no"}
  /\ UNCHANGED <<ai,cfg,route,sends>>
MatchingAI ==
  /\ ai = "waiting"
  /\ ai' \in {"match", "noMatch"}
  /\ UNCHANGED <<callback,cfg,route,sends>>
Noise == UNCHANGED vars
Decide ==
  /\ route = "hold"
  /\ CASE callback = "no" -> /\ route' = "manual" /\ sends' = sends
       [] callback = "yes" /\ ~cfg -> /\ route' = "admin" /\ sends' = sends
       [] callback = "yes" /\ cfg /\ ai = "match" ->
          /\ route' = "aiDelivery" /\ sends' = sends + 1
       [] callback = "yes" /\ cfg /\ ai = "noMatch" ->
          /\ route' = "next" /\ sends' = sends
       [] OTHER -> FALSE
  /\ UNCHANGED <<callback,ai,cfg>>
Next == MatchingPredictive \/ MatchingAI \/ Noise \/ Decide
AwaitCallback == callback = "waiting" => route = "hold" /\ sends = 0
ManualIsSeparate == route = "manual" => callback = "no" /\ sends = 0
AdminNoSend == route = "admin" => callback = "yes" /\ ~cfg /\ sends = 0
NoEarlyAI == route \in {"aiDelivery","next"} => callback = "yes" /\ cfg /\ ai # "waiting"
AtMostOnce == sends \in 0..1 /\ (sends = 1 => route = "aiDelivery" /\ ai = "match")
====
