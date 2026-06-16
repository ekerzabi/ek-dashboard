export const chatLogsData = {
  "metadata": {
    "course": "Environmental Science",
    "week": 6,
    "totalStudents": 24,
    "totalGroups": 6,
    "sessionDuration": "50 minutes",
    "topic": "Climate Change Solutions"
  },
  "groups": [
    {
      "groupId": "group_1",
      "members": [
        {"studentId": "student_001", "name": "Alex"},
        {"studentId": "student_002", "name": "Maya"},
        {"studentId": "student_003", "name": "Jordan"}
      ],
      "session": {
        "startTime": "2024-09-12T10:00:00Z",
        "endTime": "2024-09-12T10:50:00Z"
      },
      "messages": [
        {
          "messageId": "msg_001",
          "studentId": "student_001",
          "timestamp": "2024-09-12T10:02:15Z",
          "content": "Hey everyone! What do you think are the most effective renewable energy solutions?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": ["collaborative_language"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_002", 
          "studentId": "student_002",
          "timestamp": "2024-09-12T10:02:45Z",
          "content": "Good question Alex! I think solar and wind are the most promising because they're getting cheaper every year 😊",
          "indicators": {
            "reasoning": [],
            "social": ["acknowledgment", "referential_language", "emoji"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": ["positive_interaction"]
          }
        },
        {
          "messageId": "msg_003",
          "studentId": "student_003", 
          "timestamp": "2024-09-12T10:03:30Z",
          "content": "I agree with Maya. But what about nuclear energy? If we consider the carbon emissions, therefore nuclear might be more efficient in the long run.",
          "indicators": {
            "reasoning": ["logical_connection", "epistemic_instance"],
            "social": ["referential_language"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_004",
          "studentId": "student_001",
          "timestamp": "2024-09-12T10:05:12Z", 
          "content": "That's a really interesting point Jordan. However, I'm wondering about the safety concerns with nuclear power. What are your thoughts on that?",
          "indicators": {
            "reasoning": ["question_asking", "epistemic_instance"],
            "social": ["acknowledgment", "referential_language"],
            "language": [],
            "engagement": [],
            "sel": ["respectful_disagreement"]
          }
        },
        {
          "messageId": "msg_005",
          "studentId": "student_002",
          "timestamp": "2024-09-12T10:07:22Z",
          "content": "hmm good point. I feel like the safety tech has improved alot but there's still risks. Maybe we should focus on multiple solutions rather than just one?",
          "indicators": {
            "reasoning": ["epistemic_instance"],
            "social": ["acknowledgment"],
            "language": ["spelling_error"],
            "engagement": [],
            "sel": ["compromise"]
          }
        },
        {
          "messageId": "msg_006",
          "studentId": "student_003",
          "timestamp": "2024-09-12T10:09:45Z",
          "content": "Yes exactly! A diversified approach makes sense. If we combine solar, wind, and maybe some nuclear, therefore we reduce dependence on any single source. What do you guys think about energy storage solutions?",
          "indicators": {
            "reasoning": ["logical_connection", "question_asking"],
            "social": ["acknowledgment", "collaborative_language"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_007",
          "studentId": "student_001",
          "timestamp": "2024-09-12T10:12:30Z",
          "content": "Battery technology is advancing rapidly! I read that lithium-ion costs have dropped 90% since 2010. But what about environmental concerns with mining?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": [],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_008",
          "studentId": "student_002",
          "timestamp": "2024-09-12T10:15:45Z",
          "content": "As you mentioned Alex, the mining is problematic. I think we need to consider the full lifecycle impact. Therefore, maybe we should also look at alternative storage like pumped hydro?",
          "indicators": {
            "reasoning": ["logical_connection", "epistemic_instance"],
            "social": ["referential_language"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_009", 
          "studentId": "student_003",
          "timestamp": "2024-09-12T10:18:20Z",
          "content": "Great insights everyone! 👍 I'm learning so much from this discussion. Where should we focus our group presentation?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": ["acknowledgment", "emoji", "collaborative_language"],
            "language": [],
            "engagement": [],
            "sel": ["gratitude", "self_awareness"]
          }
        },
        {
          "messageId": "msg_010",
          "studentId": "student_001", 
          "timestamp": "2024-09-12T10:20:15Z",
          "content": "I think we should present a comprehensive solution that includes multiple renewable sources plus storage. Because this approach addresses the reliability concerns that many people have.",
          "indicators": {
            "reasoning": ["logical_connection", "epistemic_instance"],
            "social": [],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        }
      ]
    },
    {
      "groupId": "group_2", 
      "members": [
        {"studentId": "student_004", "name": "Sam"},
        {"studentId": "student_005", "name": "Casey"},
        {"studentId": "student_006", "name": "Taylor"},
        {"studentId": "student_007", "name": "River"}
      ],
      "session": {
        "startTime": "2024-09-12T10:00:00Z", 
        "endTime": "2024-09-12T10:50:00Z"
      },
      "messages": [
        {
          "messageId": "msg_011",
          "studentId": "student_004",
          "timestamp": "2024-09-12T10:01:30Z",
          "content": "ok so we need to talk about climate solutions. any ideas?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": ["collaborative_language"],
            "language": ["grammar_error"],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_012",
          "studentId": "student_005", 
          "timestamp": "2024-09-12T10:04:45Z",
          "content": "What about carbon capture technology? I think it could be really important for reducing emissions from existing infrastructure.",
          "indicators": {
            "reasoning": ["question_asking", "epistemic_instance"],
            "social": [],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_013",
          "studentId": "student_006",
          "timestamp": "2024-09-12T10:07:20Z",
          "content": "That's interesting Casey! But isn't carbon capture still pretty expensive? How do we make it economically viable?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": ["acknowledgment", "referential_language"],
            "language": [],
            "engagement": [],
            "sel": []
          }
        },
        {
          "messageId": "msg_014", 
          "studentId": "student_007",
          "timestamp": "2024-09-12T10:10:15Z",
          "content": "i dont think carbon capture is the answer tbh. its like putting a bandaid on the problem. we need to stop emmisions at the source imo 🤷‍♀️",
          "indicators": {
            "reasoning": ["epistemic_instance"],
            "social": ["emoji"],
            "language": ["spelling_error", "grammar_error"],
            "engagement": [],
            "sel": ["disagreement"]
          }
        },
        {
          "messageId": "msg_015",
          "studentId": "student_005",
          "timestamp": "2024-09-12T10:12:50Z",
          "content": "I can understand your perspective River, but I think we need both approaches. If we only focus on prevention, what about the emissions already in the atmosphere?",
          "indicators": {
            "reasoning": ["question_asking", "logical_connection"],
            "social": ["referential_language", "acknowledgment"],
            "language": [],
            "engagement": [],
            "sel": ["respectful_disagreement", "empathy"]
          }
        },
        {
          "messageId": "msg_016",
          "studentId": "student_004",
          "timestamp": "2024-09-12T10:15:30Z",
          "content": "Good points from both of you. Therefore, maybe our solution should include immediate emission reductions AND long-term carbon removal? What are some specific technologies we could highlight?",
          "indicators": {
            "reasoning": ["logical_connection", "question_asking"],
            "social": ["acknowledgment", "collaborative_language"],
            "language": [],
            "engagement": [],
            "sel": ["mediation"]
          }
        },
        {
          "messageId": "msg_017",
          "studentId": "student_006",
          "timestamp": "2024-09-12T10:18:45Z",
          "content": "For emission reductions: electric vehicles, renewable energy, energy efficiency. For carbon removal: reforestation, direct air capture, soil carbon sequestration. Does this sound comprehensive?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": [],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_018", 
          "studentId": "student_007",
          "timestamp": "2024-09-12T10:22:10Z",
          "content": "yeah that covers alot of ground. as you said taylor, reforestation seems like a win-win - removes co2 and helps biodiversity. should we focus on nature based solutions?",
          "indicators": {
            "reasoning": ["logical_connection", "question_asking"],
            "social": ["referential_language"],
            "language": ["spelling_error"],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_019",
          "studentId": "student_005",
          "timestamp": "2024-09-12T10:25:30Z", 
          "content": "I love that idea! 🌳 Nature-based solutions are often more cost-effective and have co-benefits. But we should also mention the scale needed - we'd need massive reforestation efforts.",
          "indicators": {
            "reasoning": ["logical_connection"],
            "social": ["emoji", "acknowledgment"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": ["enthusiasm"]
          }
        },
        {
          "messageId": "msg_020",
          "studentId": "student_004", 
          "timestamp": "2024-09-12T10:28:15Z",
          "content": "Exactly! And that brings up questions about land use and food security. How do we balance reforestation with agricultural needs?",
          "indicators": {
            "reasoning": ["question_asking", "logical_connection"],
            "social": ["acknowledgment"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        }
      ]
    },
    {
      "groupId": "group_3",
      "members": [
        {"studentId": "student_008", "name": "Morgan"},
        {"studentId": "student_009", "name": "Avery"}
      ],
      "session": {
        "startTime": "2024-09-12T10:00:00Z",
        "endTime": "2024-09-12T10:50:00Z"
      },
      "messages": [
        {
          "messageId": "msg_021",
          "studentId": "student_008", 
          "timestamp": "2024-09-12T10:03:00Z",
          "content": "Hi Avery! Ready to tackle this climate solutions assignment? Where should we start?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": ["collaborative_language"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": ["positive_interaction"]
          }
        },
        {
          "messageId": "msg_022",
          "studentId": "student_009",
          "timestamp": "2024-09-12T10:08:45Z",
          "content": "hey! sorry for the delay, was getting coffee ☕ lets think about behavioral changes - like how policy can influence individual actions?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": ["emoji"],
            "language": ["grammar_error"],
            "engagement": ["content_mention"],
            "sel": ["apology"]
          }
        },
        {
          "messageId": "msg_023", 
          "studentId": "student_008",
          "timestamp": "2024-09-12T10:10:30Z",
          "content": "No worries! That's a great angle. I think carbon pricing could be really effective because it makes the environmental costs visible in market prices. What's your opinion on carbon taxes vs cap-and-trade?",
          "indicators": {
            "reasoning": ["logical_connection", "epistemic_instance", "question_asking"],
            "social": [],
            "language": [],
            "engagement": ["content_mention"],
            "sel": ["understanding"]
          }
        },
        {
          "messageId": "msg_024",
          "studentId": "student_009",
          "timestamp": "2024-09-12T10:15:20Z",
          "content": "good question! i feel like carbon taxes are more straightforward but politically harder to implement. cap and trade might be easier to sell because it lets companies choose how to reduce emissions. what do you think?",
          "indicators": {
            "reasoning": ["epistemic_instance", "logical_connection", "question_asking"],
            "social": [],
            "language": ["grammar_error"],
            "engagement": [],
            "sel": []
          }
        },
        {
          "messageId": "msg_025",
          "studentId": "student_008",
          "timestamp": "2024-09-12T10:18:45Z",
          "content": "I agree with your assessment! The political feasibility is crucial. Therefore, maybe we should present both options with their trade-offs? We could also mention how different countries have implemented these policies.",
          "indicators": {
            "reasoning": ["logical_connection", "epistemic_instance"],
            "social": ["acknowledgment"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_026",
          "studentId": "student_009", 
          "timestamp": "2024-09-12T10:22:30Z",
          "content": "yes! case studies would be great. like how has the EU emissions trading system worked? and what about british columbia's carbon tax?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": ["acknowledgment"],
            "language": ["grammar_error"],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_027",
          "studentId": "student_008",
          "timestamp": "2024-09-12T10:26:15Z",
          "content": "Perfect examples! The BC carbon tax is interesting because it was initially revenue-neutral - they reduced other taxes to offset it. This shows how policy design can address public concerns about tax burdens.",
          "indicators": {
            "reasoning": ["logical_connection"],
            "social": ["acknowledgment"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": []
          }
        },
        {
          "messageId": "msg_028",
          "studentId": "student_009",
          "timestamp": "2024-09-12T10:30:45Z", 
          "content": "thats really smart policy design! it addresses the fairness concerns. should we also talk about non-economic policies? like regulations and standards?",
          "indicators": {
            "reasoning": ["question_asking", "logical_connection"],
            "social": [],
            "language": ["grammar_error"],
            "engagement": [],
            "sel": []
          }
        },
        {
          "messageId": "msg_029",
          "studentId": "student_008",
          "timestamp": "2024-09-12T10:34:20Z",
          "content": "Absolutely! Fuel efficiency standards for vehicles, renewable energy mandates, building codes for energy efficiency - these all complement market-based policies. I think our presentation is shaping up nicely! 😊",
          "indicators": {
            "reasoning": ["logical_connection"],
            "social": ["emoji"],
            "language": [],
            "engagement": ["content_mention"],
            "sel": ["satisfaction", "optimism"]
          }
        },
        {
          "messageId": "msg_030",
          "studentId": "student_009",
          "timestamp": "2024-09-12T10:37:50Z",
          "content": "agreed! i'm feeling good about this approach. we have economic instruments, regulatory tools, and real world examples. should we outline our presentation structure now?",
          "indicators": {
            "reasoning": ["question_asking"],
            "social": ["acknowledgment"],
            "language": ["grammar_error"],
            "engagement": [],
            "sel": ["confidence", "self_awareness"]
          }
        }
      ]
    }
  ],
  "analytics": {
    "reasoning": {
      "questionAsking": {
        "total": 23,
        "byStudent": {
          "student_001": 4,
          "student_002": 0, 
          "student_003": 2,
          "student_004": 3,
          "student_005": 3,
          "student_006": 2,
          "student_007": 2,
          "student_008": 4,
          "student_009": 3
        }
      },
      "logicalConnections": {
        "total": 15,
        "byStudent": {
          "student_001": 2,
          "student_002": 1,
          "student_003": 2,
          "student_004": 2,
          "student_005": 2,
          "student_006": 0,
          "student_007": 1,
          "student_008": 3,
          "student_009": 2
        }
      },
      "epistemicInstances": {
        "total": 12,
        "byStudent": {
          "student_001": 2,
          "student_002": 1,
          "student_003": 1,
          "student_004": 1,
          "student_005": 1,
          "student_007": 1,
          "student_008": 3,
          "student_009": 2
        }
      }
    },
    "socialInteraction": {
      "acknowledgment": {
        "total": 18,
        "byStudent": {
          "student_001": 1,
          "student_002": 3,
          "student_003": 1,
          "student_004": 2,
          "student_005": 2,
          "student_006": 2,
          "student_008": 3,
          "student_009": 4
        }
      },
      "referentialLanguage": {
        "total": 11,
        "byStudent": {
          "student_001": 1,
          "student_002": 2,
          "student_003": 2,
          "student_005": 1,
          "student_006": 1,
          "student_007": 1,
          "student_008": 1,
          "student_009": 2
        }
      },
      "emojiUsage": {
        "total": 7,
        "byStudent": {
          "student_002": 1,
          "student_003": 1,
          "student_005": 1,
          "student_007": 1,
          "student_008": 1,
          "student_009": 2
        }
      },
      "profanity": {
        "total": 0
      }
    },
    "languageQuality": {
      "grammarErrors": {
        "total": 9,
        "byStudent": {
          "student_004": 1,
          "student_007": 2,
          "student_009": 6
        }
      },
      "spellingErrors": {
        "total": 6,
        "byStudent": {
          "student_002": 1,
          "student_007": 2,
          "student_009": 3
        }
      }
    },
    "engagement": {
      "totalMessages": 30,
      "averageWordsPerMessage": 28.4,
      "averageResponseTime": 3.2,
      "contentMentions": 19,
      "byStudent": {
        "student_001": {"messages": 4, "avgWords": 32, "contentMentions": 4},
        "student_002": {"messages": 3, "avgWords": 25, "contentMentions": 3},
        "student_003": {"messages": 3, "avgWords": 35, "contentMentions": 2},
        "student_004": {"messages": 3, "avgWords": 28, "contentMentions": 1},
        "student_005": {"messages": 4, "avgWords": 31, "contentMentions": 3},
        "student_006": {"messages": 2, "avgWords": 26, "contentMentions": 2},
        "student_007": {"messages": 3, "avgWords": 22, "contentMentions": 1},
        "student_008": {"messages": 5, "avgWords": 38, "contentMentions": 6},
        "student_009": {"messages": 5, "avgWords": 21, "contentMentions": 3}
      }
    },
    "selSkills": {
      "positiveInteractions": 8,
      "respectfulDisagreement": 2,
      "empathy": 1,
      "selfAwareness": 3,
      "mediation": 1,
      "gratitude": 1,
      "apology": 1
    }
  }
};