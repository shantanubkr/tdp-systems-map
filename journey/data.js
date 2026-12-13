/** Section 138 journey map content and presentation data. */
window.JOURNEY_DATA = {
  "meta": {
    "generated": "2026-12-12",
    "rules": "No invented quotes or numbers. Quotes are verbatim from the Figma file tdp-main (YmQj9ZepJfONY3CnBiUhhs), process journal page 234:205.",
    "source": "Figma tdp-main and repo journey/data.js",
    "noChangeText": "We didn't try to change anything here.",
    "quoteNote": "All real quotes come from the prototype testing round (frames 34 to 36). There are no interview quotes in the Figma file, and no quote from an accused person. The accused side quote at 15 days is from the accused's lawyer.",
    "iconDir": "/workspace/journey-content/icons"
  },
  "stages": [
    {
      "i": 0,
      "name": "Cheque bounces",
      "whatHappens": "The bank returns the cheque unpaid and the payee gets a cheque return memo.",
      "people": [
        "Bank",
        "Complainant",
        "Accused"
      ],
      "artefacts": [
        {
          "name": "Cheque",
          "icon": "cheque"
        },
        {
          "name": "Cheque return memo",
          "icon": "return_memo"
        }
      ],
      "complainantQuote": null,
      "accusedQuote": null,
      "beforeLine": "The money is stuck. The accused may have had a cash flow problem and not bad intent, but the legal clock still starts.",
      "afterLine": "Same as before. First Step starts at the notice.",
      "whatWeChanged": "We didn't try to change anything here.",
      "timeLimit": {
        "text": "The demand notice has to go within 30 days of the payee hearing from the bank about the bounce.",
        "basis": "Law (Section 138). Also in the process book glossary as the 30 day notice period."
      },
      "sources": [
        "09 Glossary (372:398)",
        "47 Stakeholder table (807:498)",
        "46 Notes on the map (807:498 page, frame 807:368)",
        "49 Observation sheet 2 of 2 (809:368): ICICI banking professional, small businesses and cash flow"
      ],
      "sourcing": "thin"
    },
    {
      "i": 1,
      "name": "Demand notice",
      "whatHappens": "The complainant's advocate sends a written demand notice asking for the money.",
      "people": [
        "Complainant's advocate",
        "Notary or typist",
        "Postman",
        "Accused"
      ],
      "artefacts": [
        {
          "name": "Demand notice",
          "icon": "notice"
        }
      ],
      "complainantQuote": {
        "text": "About the payment which is been in dispute",
        "speaker": "Person owed money (complainant side), prototype test answer",
        "sourceFrame": "34 Can people understand their options (671:395)",
        "nodeId": "701:383",
        "note": "Answer to 'say in your own words what the guide is about'. Spelling is as written by the person."
      },
      "accusedQuote": null,
      "beforeLine": "The notice is the first paper the accused gets. It is in legal language and it does not explain that settling is possible.",
      "afterLine": "The same notice goes out with the First Step pack: a plain guide, a cost sheet and a QR code to reply.",
      "whatWeChanged": "The notice stays as it is, with one line added at the end that points to the pack. The complainant's lawyer sends the pack in the same envelope, and no court approval is needed at this stage.",
      "timeLimit": {
        "text": "Notice within 30 days of the bank's information about the bounce.",
        "basis": "Law (Section 138), also in the process book glossary."
      },
      "sources": [
        "28 The proposal (670:238)",
        "29 The settlement companion (671:238)",
        "31 From notice to resolution (671:288)",
        "19 Barriers across the system (374:464)",
        "09 Glossary (372:398)"
      ],
      "sourcing": "ok"
    },
    {
      "i": 2,
      "name": "15 days to pay",
      "whatHappens": "The accused has 15 days from getting the notice to pay. No court case has been filed yet.",
      "people": [
        "Accused",
        "Accused's advocate",
        "Family or friends",
        "Complainant's advocate"
      ],
      "artefacts": [
        {
          "name": "15 day payment window",
          "icon": "calendar"
        }
      ],
      "complainantQuote": {
        "text": "That I have to settle in 15 days or there will be fine",
        "speaker": "Person owed money (complainant side), prototype test answer",
        "sourceFrame": "34 Can people understand their options (671:395)",
        "nodeId": "701:383",
        "note": "Answer to the same question. The process book says the 15 days seemed to stand out."
      },
      "accusedQuote": {
        "text": "I am the advocate for accused and I need to respond to this notice. I need to take instructions on whether the client had actually entered into such transaction and whether he acknowledges his liability. If he does acknowledge his liability I would advise settlement in installments. If not we will contest the matter.",
        "speaker": "Lawyer for the accused, prototype test answer on the guide",
        "sourceFrame": "34 Can people understand their options (671:395)",
        "nodeId": "701:388",
        "note": "This is the accused's lawyer, not the accused. No accused person is quoted anywhere in the file."
      },
      "beforeLine": "Most people do not know they can settle at any stage, even in instalments. The 15 days pass with little happening.",
      "afterLine": "The accused reads the options in plain words and can scan the QR to reply. The reply goes to the complainant's lawyer.",
      "whatWeChanged": "The Settlement Companion, the QR response and the cost sheet all land in this window. The 15 days themselves do not change, and replying does not stop them.",
      "timeLimit": {
        "text": "15 days to pay, counted from when the accused gets the notice.",
        "basis": "Law (Section 138), also in the process book glossary."
      },
      "sources": [
        "24 Where we start (581:2637)",
        "29 The settlement companion (671:238)",
        "30 Beyond the paper (671:262)",
        "31 From notice to resolution (671:288)",
        "34 Can people understand their options (671:395)"
      ],
      "sourcing": "ok"
    },
    {
      "i": 3,
      "name": "Complaint filed",
      "whatHappens": "If nothing happens in the 15 days, the complainant can file a complaint in court.",
      "people": [
        "Complainant",
        "Complainant's advocate",
        "E-seva kendra workers",
        "Court staff"
      ],
      "artefacts": [
        {
          "name": "Complaint",
          "icon": "complaint"
        },
        {
          "name": "Court file",
          "icon": "court_file"
        }
      ],
      "complainantQuote": null,
      "accusedQuote": null,
      "beforeLine": "The court only comes in now. The case gets a place in a long list, and settling is still possible but most people do not know that.",
      "afterLine": "If both sides settled in the 15 days, there is nothing to file. If not, the complaint is filed as usual.",
      "whatWeChanged": "We didn't try to change anything here.",
      "timeLimit": {
        "text": "The complaint can be filed within one month after the 15 days end.",
        "basis": "Law (Section 138). Stated in the process book on the service journey page."
      },
      "sources": [
        "31 From notice to resolution (671:288)",
        "46 Notes on the map (807:498 page, frame 807:368)",
        "24 Where we start (581:2637)"
      ],
      "sourcing": "thin"
    },
    {
      "i": 4,
      "name": "Summons",
      "whatHappens": "The court sends a summons asking the accused to come on a date. It goes through post, iCOPS and eCourts.",
      "people": [
        "Court staff",
        "Postman",
        "Magistrate",
        "Police",
        "Accused"
      ],
      "artefacts": [
        {
          "name": "Summons",
          "icon": "summons"
        }
      ],
      "complainantQuote": null,
      "accusedQuote": null,
      "beforeLine": "Summons are unclear and lawyers have little time to explain them. Incomplete addresses make the accused hard to find.",
      "afterLine": "The summons stays as it is today. The accused may already know their options from the notice pack.",
      "whatWeChanged": "We didn't try to change anything here.",
      "laterIdea": "A QR and the cost sheet could go on the summons later, only after a pilot and with the court's approval.",
      "timeLimit": null,
      "sources": [
        "19 Barriers across the system (374:464)",
        "46 Notes on the map (807:498 page, frame 807:368)",
        "31 From notice to resolution (671:288)",
        "36 What makes people take the next step (671:439)",
        "49 Observation sheet 2 of 2 (809:368)"
      ],
      "sourcing": "ok"
    },
    {
      "i": 5,
      "name": "Accused appears, gets bail",
      "whatHappens": "The accused comes to court and gets bail. A surety bond is needed.",
      "people": [
        "Accused",
        "Accused's advocate",
        "Magistrate",
        "Family or friends",
        "Court staff"
      ],
      "artefacts": [
        {
          "name": "Bail bond",
          "icon": "bail"
        }
      ],
      "complainantQuote": null,
      "accusedQuote": null,
      "beforeLine": "Fear and confusion keep many accused away from court, even when settlement is possible. If they stay away, warrants can follow.",
      "afterLine": "Same as today for anyone who gets this far.",
      "whatWeChanged": "We didn't try to change anything here.",
      "timeLimit": null,
      "sources": [
        "24 Where we start (581:2637)",
        "46 Notes on the map (807:498 page, frame 807:368)",
        "48 Observation sheet 1 of 2 (809:238)",
        "49 Observation sheet 2 of 2 (809:368)"
      ],
      "sourcing": "thin"
    },
    {
      "i": 6,
      "name": "Hearings and trial",
      "whatHappens": "The case goes through hearing dates. Many dates end with a new date and no progress.",
      "people": [
        "Magistrate",
        "Court staff",
        "Complainant's advocate",
        "Accused's advocate",
        "Police",
        "Complainant",
        "Accused"
      ],
      "artefacts": [
        {
          "name": "Next hearing date",
          "icon": "hearing_date"
        }
      ],
      "complainantQuote": null,
      "accusedQuote": null,
      "otherQuotes": [
        {
          "text": "If the accused is not guilty and it is some other commercial transaction then he can easily prolong the matter or refuse to pay. Even if he is guilty court matters go on for very long so there is no immediate threat as such for people who routinely commit such frauds.",
          "speaker": "A lawyer (side not stated), prototype test answer on the cost of delay card",
          "sourceFrame": "35 Does the timing make a difference (671:416)",
          "nodeId": "701:398"
        }
      ],
      "beforeLine": "Court staff list a lot of cases a day and many are adjourned. Cases can run 18 months or more.",
      "afterLine": "The aim is fewer dates before the first settlement talk. This is what we hope for, and we have not tested it.",
      "whatWeChanged": "We didn't try to change anything here.",
      "note": "First Step does not touch the hearings. It works earlier so that fewer cases get here.",
      "timeLimit": {
        "text": "The law has a six month target for resolving these cases.",
        "basis": "Stated in the process book (frame 25). Lawyers told us cases can run 18 months or more."
      },
      "sources": [
        "25 What we do and what changes (581:2590)",
        "Redesign maps page 0:1, systems map text LP5 (60:300) mentor said 400 to 500 cases get listed a day and 80 to 90 percent are adjourned",
        "48 Observation sheet 1 of 2 (809:238): about 30 hearings in 30 minutes at Andheri",
        "49 Observation sheet 2 of 2 (809:368): cases can run 18+ months",
        "35 Does the timing make a difference (671:416)"
      ],
      "sourcing": "ok"
    },
    {
      "i": 7,
      "name": "Judgment or settlement",
      "whatHappens": "The case ends with a judgment, or both sides settle. These offences can be settled (compounded) under Section 147.",
      "people": [
        "Magistrate",
        "Court staff",
        "Complainant's advocate",
        "Accused's advocate",
        "Mediator or Lok Adalat"
      ],
      "artefacts": [
        {
          "name": "Judgment",
          "icon": "judgment"
        },
        {
          "name": "Settlement",
          "icon": "handshake"
        }
      ],
      "complainantQuote": null,
      "accusedQuote": null,
      "beforeLine": "Settling usually comes late, after many dates. Once a case is filed, the court may ask for an extra 0, 5, 7.5 or 10 percent of the cheque amount depending on the stage.",
      "afterLine": "Both sides can settle early, in writing. They can use a mediator or Lok Adalat if they want. The court records the settlement if a case exists.",
      "whatWeChanged": "The QR reply can lead to a mediator or Lok Adalat when both sides want to talk. The agreement is written down and each instalment gets a reminder.",
      "timeLimit": {
        "text": "Settling costs nothing extra if the cheque amount is paid before the accused's evidence is recorded.",
        "basis": "Process book (Supreme Court 2025, Sanjabij Tari v. Kishore S. Borcar)."
      },
      "sources": [
        "09 Glossary (372:398)",
        "29 The settlement companion (671:238)",
        "31 From notice to resolution (671:288)",
        "30 Beyond the paper (671:262)"
      ],
      "sourcing": "ok"
    }
  ],
  "artefacts": [
    {
      "key": "cheque",
      "name": "Cheque",
      "icon": "cheque",
      "stage": 0,
      "whatItIs": "A written order to the bank to pay money to the payee.",
      "whatItIsnt": "A bounced cheque is not an offence on its own. It becomes one under Section 138 only when the conditions in the law are met.",
      "before": "Nothing special. The cheque just comes back unpaid.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "09 Glossary (372:398)"
      ]
    },
    {
      "key": "return_memo",
      "name": "Cheque return memo",
      "icon": "return_memo",
      "stage": 0,
      "whatItIs": "The bank's paper saying the cheque came back unpaid. It is a required step and the bank's role is set by law.",
      "whatItIsnt": "It is not a notice to the accused and it does not start a court case.",
      "before": "The memo is the start of the whole process and the 30 days for the notice.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "46 Notes on the map (807:498 page, frame 807:368)",
        "47 Stakeholder table (807:498)"
      ]
    },
    {
      "key": "demand_notice",
      "name": "Demand notice",
      "icon": "notice",
      "stage": 1,
      "whatItIs": "A written demand sent by the complainant's lawyer asking the accused to pay after the cheque bounced. It is required before a Section 138 case.",
      "whatItIsnt": "It is not a court case and not a court order. No case has been filed yet.",
      "before": "The first paper the accused gets. It gives 15 days to pay and says little else.",
      "after": "It goes out with the First Step pack. The notice itself stays the same, with one line added that points to the pack.",
      "sources": [
        "09 Glossary (372:398)",
        "28 The proposal (670:238)",
        "29 The settlement companion (671:238)"
      ],
      "whatWeChanged": "One line is added at the end. The notice format and the 15 days stay as they are."
    },
    {
      "key": "window_15",
      "name": "15 day payment window",
      "icon": "calendar",
      "stage": 2,
      "whatItIs": "The 15 days the accused has to pay after getting the notice.",
      "whatItIsnt": "It is not a court deadline and nothing is filed yet. Asking for instalments does not stop the 15 days.",
      "before": "People do not know they can settle, so the window mostly passes unused.",
      "after": "The window is the same length, but now the accused has the guide, the cost sheet and a way to reply inside it.",
      "sources": [
        "09 Glossary (372:398)",
        "29 The settlement companion (671:238)",
        "24 Where we start (581:2637)"
      ]
    },
    {
      "key": "complaint",
      "name": "Complaint",
      "icon": "complaint",
      "stage": 3,
      "whatItIs": "The complaint the complainant files in court if the money is not paid in 15 days. It can be filed within one month.",
      "whatItIsnt": "It does not mean the accused is guilty. The word accused does not imply that.",
      "before": "The case enters the court list and the dates begin.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "31 From notice to resolution (671:288)",
        "09 Glossary (372:398)"
      ]
    },
    {
      "key": "summons",
      "name": "Summons",
      "icon": "summons",
      "stage": 4,
      "whatItIs": "A formal court paper asking the accused to appear on a date or respond as directed.",
      "whatItIsnt": "It is not a warrant. A warrant is a separate step that can follow if the accused does not appear.",
      "before": "Often unclear to the accused, and it may not reach them if the address is incomplete.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "09 Glossary (372:398)",
        "19 Barriers across the system (374:464)",
        "29 The settlement companion (671:238)"
      ],
      "laterIdea": "A QR and the cost sheet could go on the summons later, after a pilot and with the court's approval. A reply slip was tested on the summons and dropped."
    },
    {
      "key": "bail_bond",
      "name": "Bail bond",
      "icon": "bail",
      "stage": 5,
      "whatItIs": "The paper the accused signs to get bail. A surety bond is needed, so a surety (guarantor) puts their own money and name at risk.",
      "whatItIsnt": "It is not a punishment and not a finding of guilt.",
      "before": "Accused who fear arrest or are confused may not come at all.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "46 Notes on the map (807:498 page, frame 807:368)",
        "47 Stakeholder table (807:498)"
      ]
    },
    {
      "key": "hearing_slip",
      "name": "Next hearing date",
      "icon": "hearing_date",
      "stage": 6,
      "whatItIs": "The next date the court gives at the end of a hearing.",
      "whatItIsnt": "A date is not progress. Many listed dates end with nothing decided.",
      "before": "Dates pile up. Complainants cannot see why a date failed or what happens next.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "48 Observation sheet 1 of 2 (809:238)",
        "49 Observation sheet 2 of 2 (809:368)",
        "Redesign maps page 0:1, systems map text LP5 (60:300)"
      ],
      "note": "The process book uses 'next hearing date' and 'adjournment'. We did not find a separate slip in the sources, so the name may need checking with the team."
    },
    {
      "key": "judgment",
      "name": "Judgment",
      "icon": "judgment",
      "stage": 7,
      "whatItIs": "The court's decision at the end of the case.",
      "whatItIsnt": "It is not the only way a case ends. The offence can also be settled (compounded) under Section 147.",
      "before": "The case is decided after a long road, or settles late.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "09 Glossary (372:398)"
      ]
    },
    {
      "key": "first_step_pack",
      "name": "Demand notice with First Step pack",
      "icon": "first_step_pack",
      "stage": 1,
      "whatItIs": "A small pack that goes out with the legal demand notice. It explains the options in plain words and gives the person a safe way to reply. It has three pieces: the Settlement Companion, the QR response and referral, and the cost sheet.",
      "whatItIsnt": "It does not change the notice, the 15 days or anyone's rights. It does not replace the legal process.",
      "before": "No pack. The notice goes alone.",
      "after": "The complainant's lawyer attaches the pack from a standard template, in the same envelope. No court approval is needed at this stage.",
      "sources": [
        "28 The proposal (670:238)",
        "27 A first step towards resolution (374:516)"
      ],
      "firstStep": true,
      "whatWeChanged": "This is the change itself."
    },
    {
      "key": "settlement_companion",
      "name": "Settlement Companion",
      "icon": "settlement_companion",
      "stage": 2,
      "whatItIs": "Annexure A to the notice. One A4 sheet, printed on both sides. The front shows the 15 days and three options. The back shows what waiting costs, who to contact and free legal help (NALSA 15100). English and Marathi are on the same sheet.",
      "whatItIsnt": "It is not legal advice and not an admission that the money is owed. It does not read like another threat from the other side.",
      "before": "People hear about settling late or never.",
      "after": "The options are in plain words on one sheet, in the same envelope as the notice.",
      "sources": [
        "29 The settlement companion (671:238)",
        "32 Designed for everyone (671:350)"
      ],
      "firstStep": true,
      "whatWeChanged": "New. One page of plain words, 12 pt text, one idea per block. The Hindi version is still to be set."
    },
    {
      "key": "qr_response",
      "name": "QR response and referral pathway",
      "icon": "qr",
      "stage": 2,
      "whatItIs": "One QR code on the Companion to reply. A short web address and a WhatsApp or missed call number are printed too. The accused can pay in full, pay in parts, talk to settle, ask a question or say they do not agree. The reply goes to the complainant's lawyer, who can refer both sides to a mediator or Lok Adalat.",
      "whatItIsnt": "It is not an admission, not a legal reply to the notice, and it does not stop the 15 days. It never asks for money or a UPI PIN. Saying 'I don't agree' goes to no one on the other side.",
      "before": "There is no easy way to reply. A tear-off slip on the summons was tested, but it asked for a decision too early so it was dropped.",
      "after": "One way to reply, with no final decision needed. Replies reach the complainant's lawyer with a reference code sent by SMS or WhatsApp.",
      "sources": [
        "30 Beyond the paper (671:262)",
        "36 What makes people take the next step (671:439)",
        "32 Designed for everyone (671:350)",
        "31 From notice to resolution (671:288)"
      ],
      "firstStep": true,
      "replyOptions": [
        "Pay in full",
        "Pay in parts",
        "Talk to settle",
        "Ask a question",
        "I don't agree"
      ],
      "whatWeChanged": "New. It replaces the tear-off slip idea."
    },
    {
      "key": "cost_sheet",
      "name": "Cost of delay sheet",
      "icon": "cost_sheet",
      "stage": 2,
      "whatItIs": "Annexure B. One page that shows how long a case can take, what each hearing can cost in travel and lost work, and what the court can order. In the process book it is called Cost of waiting.",
      "whatItIsnt": "It is not a threat. It uses only figures we could source and leaves blanks when a figure is not available. A lawyer said a cost sheet alone may not move someone who does not plan to pay.",
      "before": "Nobody sees what the dates cost.",
      "after": "The cost of waiting is on paper in the notice pack. If a case is filed, the court may ask for an extra 0, 5, 7.5 or 10 percent of the cheque amount depending on the stage. For a 2,00,000 rupee cheque that is 0, 10,000, 15,000 or 20,000 rupees.",
      "sources": [
        "29 The settlement companion (671:238)",
        "28 The proposal (670:238)",
        "35 Does the timing make a difference (671:416)"
      ],
      "firstStep": true,
      "quotes": [
        {
          "text": "It's doing justice and equality",
          "speaker": "Person owed money, prototype test answer on the cost of delay card",
          "sourceFrame": "35 Does the timing make a difference (671:416)",
          "nodeId": "701:397"
        },
        {
          "text": "To settle the dispute",
          "speaker": "Person owed money, prototype test answer on the cost of delay card",
          "sourceFrame": "35 Does the timing make a difference (671:416)",
          "nodeId": "701:397"
        },
        {
          "text": "If the accused is not guilty and it is some other commercial transaction then he can easily prolong the matter or refuse to pay. Even if he is guilty court matters go on for very long so there is no immediate threat as such for people who routinely commit such frauds.",
          "speaker": "A lawyer (side not stated), prototype test answer on the cost of delay card",
          "sourceFrame": "35 Does the timing make a difference (671:416)",
          "nodeId": "701:398"
        }
      ],
      "whatWeChanged": "New."
    },
    {
      "key": "mediator_lok_adalat",
      "name": "Mediator or Lok Adalat",
      "icon": "mediator",
      "stage": 7,
      "whatItIs": "A neutral person or forum that helps both sides talk and agree. A Lok Adalat is a legal forum for compromise. It does not decide the case if the sides do not settle.",
      "whatItIsnt": "It is not a court judgment. Nobody is forced into it. Both sides have to want it.",
      "before": "Settlement talk is hard to start and tends to come late.",
      "after": "After a reply, the complainant's lawyer can refer both sides to a mediator or a Lok Adalat date.",
      "sources": [
        "09 Glossary (372:398)",
        "30 Beyond the paper (671:262)",
        "31 From notice to resolution (671:288)"
      ],
      "firstStep": true,
      "whatWeChanged": "The reply gives a clear route into a service that already exists."
    },
    {
      "key": "early_settlement",
      "name": "Early settlement",
      "icon": "handshake",
      "stage": 7,
      "whatItIs": "A written agreement between both sides, often with instalments. If a case exists, the court records it, or a Lok Adalat gives an award. Each instalment gets a reminder.",
      "whatItIsnt": "It is not a way to skip court. Once a case is filed, skipping court can lead to a warrant. Settling is a choice and it does not take away anyone's rights.",
      "before": "Settling comes late, after many dates.",
      "after": "Both sides can reach it inside the 15 days, before a complaint is filed.",
      "sources": [
        "31 From notice to resolution (671:288)",
        "28 The proposal (670:238)",
        "29 The settlement companion (671:238)"
      ],
      "firstStep": true,
      "whatWeChanged": "New. It is the end of the First Step branch."
    }
  ],
  "firstStepBranch": {
    "summary": "First Step goes out with the demand notice and works in the 15 day window. Pieces in order: Demand notice with First Step pack, Settlement Companion, QR response and referral pathway, Cost of delay sheet, Mediator or Lok Adalat, Early settlement.",
    "serviceJourney": [
      {
        "step": "Receives notice",
        "when": "Day 0",
        "touchpoint": "The notice with Annexure A and B, by registered post with an email copy.",
        "whoActs": "The complainant's lawyer.",
        "decision": "None yet. The 15 days start."
      },
      {
        "step": "Understands options",
        "when": "Days 1 to 15",
        "touchpoint": "The Companion, the cost sheet and the QR page in English, Marathi or Hindi.",
        "whoActs": "The accused, with free legal help if needed.",
        "decision": "Pay, ask for a plan, talk, ask a question, or dispute the claim."
      },
      {
        "step": "Signals intent",
        "when": "Days 1 to 15",
        "touchpoint": "The QR form, WhatsApp or a missed call, with an SMS confirmation.",
        "whoActs": "The accused replies. It reaches the complainant's lawyer.",
        "decision": "The lawyer checks with the complainant and gets back within a few working days."
      },
      {
        "step": "Discussion and referral",
        "when": "After a reply",
        "touchpoint": "A phone call, or a mediation or Lok Adalat date.",
        "whoActs": "Both sides and their lawyers, with a mediator if they choose one.",
        "decision": "Can both sides agree on an amount and a plan?"
      },
      {
        "step": "Agreement formalised",
        "when": "When both agree",
        "touchpoint": "A written settlement. If a case exists, the court records it or a Lok Adalat gives an award.",
        "whoActs": "Both parties, and the court if a case exists.",
        "decision": "The terms are kept, with a reminder for each instalment."
      }
    ],
    "source": "31 From notice to resolution (671:288)",
    "whoDecidesWhat": [
      "The accused decides whether to reply and what to offer.",
      "The complainant decides whether to accept, change or refuse a plan.",
      "Each lawyer advises their own client. The pack says the complainant's lawyer acts for the other side.",
      "The court only comes in once a case is filed."
    ]
  },
  "personas": {
    "note": "Figma has the archetype names and short lines, no quotes. Archetypes: confused complainant, tired complainant, uncertain accused, constrained accused. The line texts are listed in process journal frame 18 (374:458) and are not clearly matched to each name in the metadata, so check against the frame before using.",
    "lines": [
      "Seeking recovery of money tied up in a prolonged dispute.",
      "Uncertain as to what to do next in the stagnant case.",
      "Open to resolving the dispute but needs a workable arrangement.",
      "Confused about the summons, the claim and what to do next."
    ]
  },
  "otherRealQuotesNotAssignedToStage": [
    {
      "text": "There are no provision for instalments",
      "speaker": "A lawyer (side not stated) who stopped the test early",
      "sourceFrame": "36 What makes people take the next step (671:439)",
      "nodeId": "701:413"
    },
    {
      "text": "Slip may not work in real life",
      "speaker": "A lawyer (side not stated), closing comment on the slip",
      "sourceFrame": "36 What makes people take the next step (671:439)",
      "nodeId": "908:559"
    },
    {
      "text": "because it requires a final decision",
      "speaker": "A lawyer (side not stated), on why the note on the slip was wrong",
      "sourceFrame": "36 What makes people take the next step (671:439)",
      "nodeId": "701:412"
    },
    {
      "text": "Attend online",
      "speaker": "A complainant, prototype test answer on the summons reply slip",
      "sourceFrame": "36 What makes people take the next step (671:439)",
      "nodeId": "701:411",
      "note": "They also said they did not want a court case."
    }
  ],
  "unusedButUsefulFacts": [
    "Andheri court: about 30 hearings in 30 minutes, complainants absent more often than accused (obs sheet 809:238).",
    "ACJM court lawyers: cases can run 18+ months, the accused has 15 days (809:368).",
    "Mentor: 400 to 500 cases listed a day and 80 to 90 percent adjourned (systems map LP5, node 60:300, page 0:1).",
    "1,17,190 cheque cases pending in Mumbai district courts on 1 September 2025 (Supreme Court of India 2025, process book frame 10, 663:442).",
    "Test results: plainer notice and summons were marked better again and again. Complainants picked instalments. Small early round, signals not proof (frame 37, 671:460)."
  ],
  "artefactByKey": {
    "cheque": {
      "key": "cheque",
      "name": "Cheque",
      "icon": "cheque",
      "stage": 0,
      "whatItIs": "A written order to the bank to pay money to the payee.",
      "whatItIsnt": "A bounced cheque is not an offence on its own. It becomes one under Section 138 only when the conditions in the law are met.",
      "before": "Nothing special. The cheque just comes back unpaid.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "09 Glossary (372:398)"
      ]
    },
    "return_memo": {
      "key": "return_memo",
      "name": "Cheque return memo",
      "icon": "return_memo",
      "stage": 0,
      "whatItIs": "The bank's paper saying the cheque came back unpaid. It is a required step and the bank's role is set by law.",
      "whatItIsnt": "It is not a notice to the accused and it does not start a court case.",
      "before": "The memo is the start of the whole process and the 30 days for the notice.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "46 Notes on the map (807:498 page, frame 807:368)",
        "47 Stakeholder table (807:498)"
      ]
    },
    "demand_notice": {
      "key": "demand_notice",
      "name": "Demand notice",
      "icon": "notice",
      "stage": 1,
      "whatItIs": "A written demand sent by the complainant's lawyer asking the accused to pay after the cheque bounced. It is required before a Section 138 case.",
      "whatItIsnt": "It is not a court case and not a court order. No case has been filed yet.",
      "before": "The first paper the accused gets. It gives 15 days to pay and says little else.",
      "after": "It goes out with the First Step pack. The notice itself stays the same, with one line added that points to the pack.",
      "sources": [
        "09 Glossary (372:398)",
        "28 The proposal (670:238)",
        "29 The settlement companion (671:238)"
      ],
      "whatWeChanged": "One line is added at the end. The notice format and the 15 days stay as they are."
    },
    "window_15": {
      "key": "window_15",
      "name": "15 day payment window",
      "icon": "calendar",
      "stage": 2,
      "whatItIs": "The 15 days the accused has to pay after getting the notice.",
      "whatItIsnt": "It is not a court deadline and nothing is filed yet. Asking for instalments does not stop the 15 days.",
      "before": "People do not know they can settle, so the window mostly passes unused.",
      "after": "The window is the same length, but now the accused has the guide, the cost sheet and a way to reply inside it.",
      "sources": [
        "09 Glossary (372:398)",
        "29 The settlement companion (671:238)",
        "24 Where we start (581:2637)"
      ]
    },
    "complaint": {
      "key": "complaint",
      "name": "Complaint",
      "icon": "complaint",
      "stage": 3,
      "whatItIs": "The complaint the complainant files in court if the money is not paid in 15 days. It can be filed within one month.",
      "whatItIsnt": "It does not mean the accused is guilty. The word accused does not imply that.",
      "before": "The case enters the court list and the dates begin.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "31 From notice to resolution (671:288)",
        "09 Glossary (372:398)"
      ]
    },
    "summons": {
      "key": "summons",
      "name": "Summons",
      "icon": "summons",
      "stage": 4,
      "whatItIs": "A formal court paper asking the accused to appear on a date or respond as directed.",
      "whatItIsnt": "It is not a warrant. A warrant is a separate step that can follow if the accused does not appear.",
      "before": "Often unclear to the accused, and it may not reach them if the address is incomplete.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "09 Glossary (372:398)",
        "19 Barriers across the system (374:464)",
        "29 The settlement companion (671:238)"
      ],
      "laterIdea": "A QR and the cost sheet could go on the summons later, after a pilot and with the court's approval. A reply slip was tested on the summons and dropped."
    },
    "bail_bond": {
      "key": "bail_bond",
      "name": "Bail bond",
      "icon": "bail",
      "stage": 5,
      "whatItIs": "The paper the accused signs to get bail. A surety bond is needed, so a surety (guarantor) puts their own money and name at risk.",
      "whatItIsnt": "It is not a punishment and not a finding of guilt.",
      "before": "Accused who fear arrest or are confused may not come at all.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "46 Notes on the map (807:498 page, frame 807:368)",
        "47 Stakeholder table (807:498)"
      ]
    },
    "hearing_slip": {
      "key": "hearing_slip",
      "name": "Next hearing date",
      "icon": "hearing_date",
      "stage": 6,
      "whatItIs": "The next date the court gives at the end of a hearing.",
      "whatItIsnt": "A date is not progress. Many listed dates end with nothing decided.",
      "before": "Dates pile up. Complainants cannot see why a date failed or what happens next.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "48 Observation sheet 1 of 2 (809:238)",
        "49 Observation sheet 2 of 2 (809:368)",
        "Redesign maps page 0:1, systems map text LP5 (60:300)"
      ],
      "note": "The process book uses 'next hearing date' and 'adjournment'. We did not find a separate slip in the sources, so the name may need checking with the team."
    },
    "judgment": {
      "key": "judgment",
      "name": "Judgment",
      "icon": "judgment",
      "stage": 7,
      "whatItIs": "The court's decision at the end of the case.",
      "whatItIsnt": "It is not the only way a case ends. The offence can also be settled (compounded) under Section 147.",
      "before": "The case is decided after a long road, or settles late.",
      "after": "We didn't try to change anything here.",
      "sources": [
        "09 Glossary (372:398)"
      ]
    },
    "first_step_pack": {
      "key": "first_step_pack",
      "name": "Demand notice with First Step pack",
      "icon": "first_step_pack",
      "stage": 1,
      "whatItIs": "A small pack that goes out with the legal demand notice. It explains the options in plain words and gives the person a safe way to reply. It has three pieces: the Settlement Companion, the QR response and referral, and the cost sheet.",
      "whatItIsnt": "It does not change the notice, the 15 days or anyone's rights. It does not replace the legal process.",
      "before": "No pack. The notice goes alone.",
      "after": "The complainant's lawyer attaches the pack from a standard template, in the same envelope. No court approval is needed at this stage.",
      "sources": [
        "28 The proposal (670:238)",
        "27 A first step towards resolution (374:516)"
      ],
      "firstStep": true,
      "whatWeChanged": "This is the change itself."
    },
    "settlement_companion": {
      "key": "settlement_companion",
      "name": "Settlement Companion",
      "icon": "settlement_companion",
      "stage": 2,
      "whatItIs": "Annexure A to the notice. One A4 sheet, printed on both sides. The front shows the 15 days and three options. The back shows what waiting costs, who to contact and free legal help (NALSA 15100). English and Marathi are on the same sheet.",
      "whatItIsnt": "It is not legal advice and not an admission that the money is owed. It does not read like another threat from the other side.",
      "before": "People hear about settling late or never.",
      "after": "The options are in plain words on one sheet, in the same envelope as the notice.",
      "sources": [
        "29 The settlement companion (671:238)",
        "32 Designed for everyone (671:350)"
      ],
      "firstStep": true,
      "whatWeChanged": "New. One page of plain words, 12 pt text, one idea per block. The Hindi version is still to be set."
    },
    "qr_response": {
      "key": "qr_response",
      "name": "QR response and referral pathway",
      "icon": "qr",
      "stage": 2,
      "whatItIs": "One QR code on the Companion to reply. A short web address and a WhatsApp or missed call number are printed too. The accused can pay in full, pay in parts, talk to settle, ask a question or say they do not agree. The reply goes to the complainant's lawyer, who can refer both sides to a mediator or Lok Adalat.",
      "whatItIsnt": "It is not an admission, not a legal reply to the notice, and it does not stop the 15 days. It never asks for money or a UPI PIN. Saying 'I don't agree' goes to no one on the other side.",
      "before": "There is no easy way to reply. A tear-off slip on the summons was tested, but it asked for a decision too early so it was dropped.",
      "after": "One way to reply, with no final decision needed. Replies reach the complainant's lawyer with a reference code sent by SMS or WhatsApp.",
      "sources": [
        "30 Beyond the paper (671:262)",
        "36 What makes people take the next step (671:439)",
        "32 Designed for everyone (671:350)",
        "31 From notice to resolution (671:288)"
      ],
      "firstStep": true,
      "replyOptions": [
        "Pay in full",
        "Pay in parts",
        "Talk to settle",
        "Ask a question",
        "I don't agree"
      ],
      "whatWeChanged": "New. It replaces the tear-off slip idea."
    },
    "cost_sheet": {
      "key": "cost_sheet",
      "name": "Cost of delay sheet",
      "icon": "cost_sheet",
      "stage": 2,
      "whatItIs": "Annexure B. One page that shows how long a case can take, what each hearing can cost in travel and lost work, and what the court can order. In the process book it is called Cost of waiting.",
      "whatItIsnt": "It is not a threat. It uses only figures we could source and leaves blanks when a figure is not available. A lawyer said a cost sheet alone may not move someone who does not plan to pay.",
      "before": "Nobody sees what the dates cost.",
      "after": "The cost of waiting is on paper in the notice pack. If a case is filed, the court may ask for an extra 0, 5, 7.5 or 10 percent of the cheque amount depending on the stage. For a 2,00,000 rupee cheque that is 0, 10,000, 15,000 or 20,000 rupees.",
      "sources": [
        "29 The settlement companion (671:238)",
        "28 The proposal (670:238)",
        "35 Does the timing make a difference (671:416)"
      ],
      "firstStep": true,
      "quotes": [
        {
          "text": "It's doing justice and equality",
          "speaker": "Person owed money, prototype test answer on the cost of delay card",
          "sourceFrame": "35 Does the timing make a difference (671:416)",
          "nodeId": "701:397"
        },
        {
          "text": "To settle the dispute",
          "speaker": "Person owed money, prototype test answer on the cost of delay card",
          "sourceFrame": "35 Does the timing make a difference (671:416)",
          "nodeId": "701:397"
        },
        {
          "text": "If the accused is not guilty and it is some other commercial transaction then he can easily prolong the matter or refuse to pay. Even if he is guilty court matters go on for very long so there is no immediate threat as such for people who routinely commit such frauds.",
          "speaker": "A lawyer (side not stated), prototype test answer on the cost of delay card",
          "sourceFrame": "35 Does the timing make a difference (671:416)",
          "nodeId": "701:398"
        }
      ],
      "whatWeChanged": "New."
    },
    "mediator_lok_adalat": {
      "key": "mediator_lok_adalat",
      "name": "Mediator or Lok Adalat",
      "icon": "mediator",
      "stage": 7,
      "whatItIs": "A neutral person or forum that helps both sides talk and agree. A Lok Adalat is a legal forum for compromise. It does not decide the case if the sides do not settle.",
      "whatItIsnt": "It is not a court judgment. Nobody is forced into it. Both sides have to want it.",
      "before": "Settlement talk is hard to start and tends to come late.",
      "after": "After a reply, the complainant's lawyer can refer both sides to a mediator or a Lok Adalat date.",
      "sources": [
        "09 Glossary (372:398)",
        "30 Beyond the paper (671:262)",
        "31 From notice to resolution (671:288)"
      ],
      "firstStep": true,
      "whatWeChanged": "The reply gives a clear route into a service that already exists."
    },
    "early_settlement": {
      "key": "early_settlement",
      "name": "Early settlement",
      "icon": "handshake",
      "stage": 7,
      "whatItIs": "A written agreement between both sides, often with instalments. If a case exists, the court records it, or a Lok Adalat gives an award. Each instalment gets a reminder.",
      "whatItIsnt": "It is not a way to skip court. Once a case is filed, skipping court can lead to a warrant. Settling is a choice and it does not take away anyone's rights.",
      "before": "Settling comes late, after many dates.",
      "after": "Both sides can reach it inside the 15 days, before a complaint is filed.",
      "sources": [
        "31 From notice to resolution (671:288)",
        "28 The proposal (670:238)",
        "29 The settlement companion (671:238)"
      ],
      "firstStep": true,
      "whatWeChanged": "New. It is the end of the First Step branch."
    }
  },
  "presentation": [
    {
      "id": "overview",
      "title": "Cheque bounce journey",
      "heading": "Eight steps in a Section 138 case",
      "lead": "One path from cheque bounce to judgment, for complainant and accused."
    },
    {
      "id": "personas",
      "title": "The people",
      "heading": "Who is in this journey",
      "lead": "Two people, pulled into the same legal path."
    },
    {
      "id": "before-intro",
      "title": "Before",
      "heading": "Before: years of dates",
      "lead": "The old path stacks delay on delay.",
      "preferView": "before"
    },
    {
      "id": "before-journey",
      "title": "Before",
      "heading": "Before: years of dates",
      "lead": "Watch the stress build across every stage.",
      "preferView": "before",
      "animateBeforeJourney": true
    },
    {
      "id": "after-1",
      "title": "After",
      "heading": "Demand notice and First Step",
      "lead": "Plain words and tools ride with the notice.",
      "stage": 1,
      "preferView": "after"
    },
    {
      "id": "after-2",
      "title": "After",
      "heading": "15 days to pay",
      "lead": "Settlement Companion, QR response and cost of delay sheet.",
      "stage": 2,
      "preferView": "after"
    },
    {
      "id": "after-3",
      "title": "After",
      "heading": "Mediator or Lok Adalat",
      "lead": "Both sides can talk with help, if they choose.",
      "stage": 3,
      "preferView": "after"
    },
    {
      "id": "after-4",
      "title": "After",
      "heading": "Early settlement",
      "lead": "A written deal before the case drags on.",
      "stage": 4,
      "preferView": "after"
    },
    {
      "id": "after-settled",
      "title": "After",
      "heading": "No longer needed if settled",
      "lead": "Bail, hearings and judgment fall away when it ends early.",
      "stage": 5,
      "preferView": "after"
    },
    {
      "id": "compare",
      "title": "Compare",
      "heading": "Before and after on one map",
      "lead": "Solid lines are before. Dashed lines are after First Step."
    }
  ],
  "stickies": [
    {
      "stage": 2,
      "lines": [
        "Nobody uses",
        "these 15 days"
      ]
    },
    {
      "stage": 6,
      "lines": [
        "Next date,",
        "again"
      ]
    }
  ],
  "complainant": {
    "title": "Complainant",
    "roleLabel": "Confused complainant",
    "summary": "Seeking recovery of money tied up in a prolonged dispute.",
    "image": "assets/confused_complainant.png",
    "portrait": "assets/complainant_bust.webp",
    "allies": [
      {
        "label": "Bank"
      },
      {
        "label": "Complainant's advocate"
      },
      {
        "label": "Notary or typist"
      },
      {
        "label": "E-seva kendra workers"
      }
    ],
    "frustration": {
      "today": [
        0.78,
        0.9,
        0.26,
        0.88,
        1.0,
        0.93,
        0.97,
        0.95
      ],
      "after": [
        0.78,
        0.58,
        0.14,
        0.38,
        0.3,
        0.22,
        0.2,
        0.16
      ]
    }
  },
  "accused": {
    "title": "Accused",
    "roleLabel": "Uncertain accused",
    "summary": "Open to resolving the dispute but needs a workable arrangement.",
    "image": "assets/uncertain_accused.png",
    "portrait": "assets/accused_bust.webp",
    "allies": [
      {
        "label": "Accused's advocate"
      },
      {
        "label": "Family or friends"
      }
    ],
    "frustration": {
      "today": [
        0.15,
        0.92,
        0.5,
        0.86,
        0.4,
        0.78,
        0.85,
        0.82
      ],
      "after": [
        0.15,
        0.52,
        0.32,
        0.42,
        0.16,
        0.26,
        0.22,
        0.18
      ]
    }
  },
  "afterStageNames": [
    "Cheque bounces",
    "Demand notice with First Step pack",
    "15 days to pay",
    "Mediator or Lok Adalat",
    "Early settlement",
    "No longer needed if settled",
    "No longer needed if settled",
    "No longer needed if settled"
  ],
  "afterGreyStages": [
    5,
    6,
    7
  ],
  "stageAfterPanel": [
    null,
    {
      "whatHappens": "The complainant's advocate sends a written demand notice with the First Step pack so the accused can see options during the 15 days.",
      "afterLine": "The notice carries plain language, the Settlement Companion, a cost of delay sheet and a way to reply."
    },
    null,
    {
      "whatHappens": "A mediator or Lok Adalat helps both sides talk and agree. Nobody is forced into it. Both sides have to want it.",
      "afterLine": "After a reply in the 15 days, the complainant's lawyer can refer both sides to a mediator or a Lok Adalat date.",
      "people": [
        "Mediator",
        "Complainant's advocate",
        "Accused's advocate",
        "Complainant",
        "Accused"
      ]
    },
    {
      "whatHappens": "Both sides agree on a written settlement, often with instalments. If a case already exists, the court records it or a Lok Adalat gives an award. Each instalment can get a reminder.",
      "afterLine": "Both sides can reach it inside the 15 days, before a complaint is filed.",
      "people": [
        "Complainant",
        "Accused",
        "Complainant's advocate",
        "Accused's advocate"
      ]
    },
    {
      "whatHappens": "If both sides already settled on the First Step path, the accused does not need to appear in court for bail on a summons that is not sent.",
      "afterLine": "This step is not needed when the dispute was settled earlier.",
      "people": [
        "Complainant",
        "Accused"
      ]
    },
    {
      "whatHappens": "If the case settled early, the matter does not go through repeated hearing dates.",
      "afterLine": "This step is not needed when the dispute was settled earlier.",
      "people": [
        "Complainant",
        "Accused"
      ]
    },
    {
      "whatHappens": "If the case settled early, there is no final judgment or late settlement at this stage.",
      "afterLine": "This step is not needed when the dispute was settled earlier.",
      "people": [
        "Complainant",
        "Accused"
      ]
    }
  ],
  "iconCredit": "Icons: Freehand free icons by Streamline, CC BY 4.0, recoloured. Gavel and handcuffs icons by Lorc, game-icons.net, CC BY 3.0."
};
