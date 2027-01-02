// AUTO-GENERATED from contracts/moneyreload.contract.json. Do not edit by hand.
// Run 'npm run contracts:generate' in money-reload-server after changing the contract.
// Contract version: 2.

export const TAG_CATALOG = [
  {
    id: "food_and_drinks",
    label: "Food & Drinks",
    description: "Eating out, Swiggy, Zomato etc.",
    icon: "Restaurant",
    subtags: [
      {
        id: "eating_out",
        label: "Eating out",
        icon: "Restaurant"
      },
      {
        id: "food_delivery",
        label: "Food Delivery",
        icon: "DeliveryDining"
      },
      {
        id: "liquor",
        label: "Liquor",
        icon: "LocalBar"
      },
      {
        id: "beverages",
        label: "Beverages",
        icon: "LocalCafe"
      },
      {
        id: "tiffin",
        label: "Tiffin",
        icon: "LunchDining"
      },
      {
        id: "snacks",
        label: "Snacks",
        icon: "Cookie"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "transport",
    label: "Transport",
    description: "Uber, Ola and other modes of transport",
    icon: "DirectionsCar",
    subtags: [
      {
        id: "cab",
        label: "Cab",
        icon: "LocalTaxi"
      },
      {
        id: "auto",
        label: "Auto",
        icon: "TwoWheeler"
      },
      {
        id: "train",
        label: "Train",
        icon: "Train"
      },
      {
        id: "flight",
        label: "Flight",
        icon: "Flight"
      },
      {
        id: "bus",
        label: "Bus",
        icon: "DirectionsBus"
      },
      {
        id: "metro",
        label: "Metro",
        icon: "Subway"
      },
      {
        id: "bike_taxi",
        label: "Bike taxi",
        icon: "TwoWheeler"
      },
      {
        id: "fastag",
        label: "Fastag",
        icon: "Payments"
      },
      {
        id: "toll",
        label: "Toll",
        icon: "Toll"
      },
      {
        id: "lounge",
        label: "Lounge",
        icon: "AirlineSeatReclineNormal"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "fuel",
    label: "Fuel",
    description: "Fuel for your vehicle",
    icon: "LocalGasStation",
    subtags: [
      {
        id: "cng",
        label: "CNG",
        icon: "LocalGasStation"
      },
      {
        id: "petrol",
        label: "Petrol",
        icon: "LocalGasStation"
      },
      {
        id: "diesel",
        label: "Diesel",
        icon: "LocalGasStation"
      },
      {
        id: "ev_charge",
        label: "EV Charge",
        icon: "Bolt"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "shopping",
    label: "Shopping",
    description: "Clothes, shoes, furniture etc.",
    icon: "ShoppingBag",
    subtags: [
      {
        id: "clothes",
        label: "Clothes",
        icon: "Checkroom"
      },
      {
        id: "footwear",
        label: "Footwear",
        icon: "DirectionsWalk"
      },
      {
        id: "electronics",
        label: "Electronics",
        icon: "Devices"
      },
      {
        id: "festival",
        label: "Festival",
        icon: "Celebration"
      },
      {
        id: "books",
        label: "Books",
        icon: "MenuBook"
      },
      {
        id: "household",
        label: "Household",
        icon: "House"
      },
      {
        id: "jewellery",
        label: "Jewellery",
        icon: "Diamond"
      },
      {
        id: "furniture",
        label: "Furniture",
        icon: "Chair"
      },
      {
        id: "utensils",
        label: "Utensils",
        icon: "Kitchen"
      },
      {
        id: "vehicle",
        label: "Vehicle",
        icon: "DirectionsCar"
      },
      {
        id: "cosmetics",
        label: "Cosmetics",
        icon: "Spa"
      },
      {
        id: "devotional",
        label: "Devotional",
        icon: "TempleHindu"
      },
      {
        id: "gift",
        label: "Gifts",
        icon: "ShoppingBag"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "groceries",
    label: "Groceries",
    description: "Kitchen and other household supplies",
    icon: "ShoppingCart",
    subtags: [
      {
        id: "delivery",
        label: "Delivery",
        icon: "DeliveryDining"
      },
      {
        id: "dmart",
        label: "DMart",
        icon: "Store"
      },
      {
        id: "vegetables",
        label: "Vegetables",
        icon: "LocalFlorist"
      },
      {
        id: "fruits",
        label: "Fruits",
        icon: "Apple"
      },
      {
        id: "meat",
        label: "Meat",
        icon: "Restaurant"
      },
      {
        id: "eggs",
        label: "Eggs",
        icon: "Egg"
      },
      {
        id: "dairy",
        label: "Dairy",
        icon: "LocalDrink"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "home",
    label: "Home",
    description: "Running and maintaining your home",
    icon: "Home",
    subtags: [
      {
        id: "essentials",
        label: "Essentials",
        icon: "Home"
      },
      {
        id: "maintenance",
        label: "Maintenance",
        icon: "Build"
      },
      {
        id: "decor",
        label: "Decor",
        icon: "AutoAwesome"
      },
      {
        id: "repair",
        label: "Repair",
        icon: "Construction"
      },
      {
        id: "pest_control",
        label: "Pest control",
        icon: "BugReport"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "entertainment",
    label: "Entertainment",
    description: "Movies, shows, sports and more",
    icon: "Movie",
    subtags: [
      {
        id: "movies",
        label: "Movies",
        icon: "Movie"
      },
      {
        id: "shows",
        label: "Shows",
        icon: "Theaters"
      },
      {
        id: "sports",
        label: "Sports",
        icon: "SportsSoccer"
      },
      {
        id: "bowling",
        label: "Bowling",
        icon: "Sports"
      },
      {
        id: "drive",
        label: "Drive",
        icon: "DirectionsCar"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "events",
    label: "Events",
    description: "Weddings, parties and celebrations",
    icon: "Event",
    subtags: [
      {
        id: "wedding",
        label: "Wedding",
        icon: "Celebration"
      },
      {
        id: "party",
        label: "Party",
        icon: "Cake"
      },
      {
        id: "spiritual",
        label: "Spiritual",
        icon: "TempleHindu"
      },
      {
        id: "donation",
        label: "Donation",
        icon: "Event"
      },
      {
        id: "birthday",
        label: "Birthday",
        icon: "Event"
      },
      {
        id: "anniversary",
        label: "Anniversary",
        icon: "Event"
      },
      {
        id: "ceremony",
        label: "Ceremony",
        icon: "Event"
      },
      {
        id: "festival",
        label: "Festival",
        icon: "Event"
      },
      {
        id: "meeting",
        label: "Meeting",
        icon: "Event"
      },
      {
        id: "appointment",
        label: "Appointment",
        icon: "Event"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "travel",
    label: "Travel",
    description: "Trips, stays and activities",
    icon: "Flight",
    subtags: [
      {
        id: "trip",
        label: "Trip",
        icon: "Flight"
      },
      {
        id: "breakfast",
        label: "Breakfast",
        icon: "FreeBreakfast"
      },
      {
        id: "meal",
        label: "Meal",
        icon: "Restaurant"
      },
      {
        id: "activities",
        label: "Activities",
        icon: "Hiking"
      },
      {
        id: "hotel",
        label: "Hotel",
        icon: "Hotel"
      },
      {
        id: "transport",
        label: "Transport",
        icon: "DirectionsCar"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "medical",
    label: "Medical",
    description: "Medicines, clinics and lab tests",
    icon: "LocalHospital",
    subtags: [
      {
        id: "medicines",
        label: "Medicines",
        icon: "Medication"
      },
      {
        id: "hospital",
        label: "Hospital",
        icon: "LocalHospital"
      },
      {
        id: "clinic",
        label: "Clinic",
        icon: "MedicalServices"
      },
      {
        id: "lab_tests",
        label: "Lab tests",
        icon: "Biotech"
      },
      {
        id: "hygiene",
        label: "Hygiene",
        icon: "Sanitizer"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "personal",
    label: "Personal",
    description: "Self care, grooming and hobbies",
    icon: "Person",
    subtags: [
      {
        id: "self_care",
        label: "Self care",
        icon: "Spa"
      },
      {
        id: "grooming",
        label: "Grooming",
        icon: "ContentCut"
      },
      {
        id: "hobbies",
        label: "Hobbies",
        icon: "Palette"
      },
      {
        id: "education",
        label: "Education",
        icon: "School"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "fitness",
    label: "Fitness",
    description: "Gym, yoga, coaching and equipment",
    icon: "FitnessCenter",
    subtags: [
      {
        id: "gym",
        label: "Gym",
        icon: "FitnessCenter"
      },
      {
        id: "yoga",
        label: "Yoga",
        icon: "SelfImprovement"
      },
      {
        id: "turf",
        label: "Turf",
        icon: "SportsSoccer"
      },
      {
        id: "coaching",
        label: "Coaching",
        icon: "VolunteerActivism"
      },
      {
        id: "equipment",
        label: "Equipment",
        icon: "Sports"
      },
      {
        id: "nutrition",
        label: "Nutrition",
        icon: "LocalDining"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "services",
    label: "Services",
    description: "Plumber, electrician, laundry and more",
    icon: "Build",
    subtags: [
      {
        id: "plumber",
        label: "Plumber",
        icon: "Plumbing"
      },
      {
        id: "electrician",
        label: "Electrician",
        icon: "Bolt"
      },
      {
        id: "laundry",
        label: "Laundry",
        icon: "LocalLaundryService"
      },
      {
        id: "mechanic",
        label: "Mechanic",
        icon: "Build"
      },
      {
        id: "legal",
        label: "Legal",
        icon: "Gavel"
      },
      {
        id: "logistics",
        label: "Logistics",
        icon: "LocalShipping"
      },
      {
        id: "fees",
        label: "Fees",
        icon: "Build"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "bills",
    label: "Bills",
    description: "Mobile, postpaid, credit card, rent and utilities",
    icon: "Receipt",
    subtags: [
      {
        id: "mobile_recharge",
        label: "Mobile recharge",
        icon: "PhoneAndroid"
      },
      {
        id: "postpaid_bill",
        label: "Postpaid Bill",
        icon: "Receipt"
      },
      {
        id: "credit_card",
        label: "Credit card",
        icon: "CreditCard"
      },
      {
        id: "rent",
        label: "Rent",
        icon: "Home"
      },
      {
        id: "water",
        label: "Water",
        icon: "WaterDrop"
      },
      {
        id: "electricity",
        label: "Electricity",
        icon: "Bolt"
      },
      {
        id: "gas",
        label: "Gas",
        icon: "LocalGasStation"
      },
      {
        id: "internet",
        label: "Internet",
        icon: "Wifi"
      },
      {
        id: "househelp",
        label: "Househelp",
        icon: "Person"
      },
      {
        id: "cook",
        label: "Cook",
        icon: "Restaurant"
      },
      {
        id: "insurance",
        label: "Insurance",
        icon: "LocalHospital"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "subscriptions",
    label: "Subscriptions",
    description: "Software, OTT, AI agents and apps",
    icon: "Subscriptions",
    subtags: [
      {
        id: "software",
        label: "Software",
        icon: "Computer"
      },
      {
        id: "ott",
        label: "OTT",
        icon: "LiveTv"
      },
      {
        id: "ai_agent",
        label: "AI agent",
        icon: "SmartToy"
      },
      {
        id: "app",
        label: "App",
        icon: "Apps"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "emi",
    label: "EMI",
    description: "Instalments on electronics, house, vehicle and education",
    icon: "AccountBalance",
    subtags: [
      {
        id: "electronics",
        label: "Electronics",
        icon: "Devices"
      },
      {
        id: "house",
        label: "House",
        icon: "Home"
      },
      {
        id: "vehicle",
        label: "Vehicle",
        icon: "DirectionsCar"
      },
      {
        id: "education",
        label: "Education",
        icon: "School"
      },
      {
        id: "personal",
        label: "Personal",
        icon: "AccountBalance"
      },
      {
        id: "gold",
        label: "Gold",
        icon: "AccountBalance"
      },
      {
        id: "business",
        label: "Business",
        icon: "AccountBalance"
      },
      {
        id: "mortgage",
        label: "Mortgage",
        icon: "AccountBalance"
      },
      {
        id: "credit_card",
        label: "Credit Card",
        icon: "AccountBalance"
      },
      {
        id: "loan_repayment",
        label: "Loan repayment",
        icon: "AccountBalance"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "investment",
    label: "Investment",
    description: "Mutual funds, stocks, gold and deposits",
    icon: "TrendingUp",
    subtags: [
      {
        id: "mutual_fund",
        label: "Mutual fund",
        icon: "ShowChart"
      },
      {
        id: "stocks",
        label: "Stocks",
        icon: "QueryStats"
      },
      {
        id: "gold",
        label: "Gold",
        icon: "MonetizationOn"
      },
      {
        id: "rd",
        label: "RD",
        icon: "Savings"
      },
      {
        id: "fd",
        label: "FD",
        icon: "AccountBalance"
      },
      {
        id: "pf",
        label: "PF",
        icon: "AccountBalanceWallet"
      },
      {
        id: "real_estate",
        label: "Real estate",
        icon: "Apartment"
      },
      {
        id: "crypto",
        label: "Crypto",
        icon: "CurrencyBitcoin"
      },
      {
        id: "emergency_fund",
        label: "Emergency fund",
        icon: "TrendingUp"
      },
      {
        id: "retirement",
        label: "Retirement",
        icon: "TrendingUp"
      },
      {
        id: "business",
        label: "Business",
        icon: "TrendingUp"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "support",
    label: "Support",
    description: "Money sent to parents, spouse, kids and friends",
    icon: "FamilyRestroom",
    subtags: [
      {
        id: "parents",
        label: "Parents",
        icon: "FamilyRestroom"
      },
      {
        id: "spouse",
        label: "Spouse",
        icon: "Person"
      },
      {
        id: "kids",
        label: "Kids",
        icon: "ChildCare"
      },
      {
        id: "friends",
        label: "Friends",
        icon: "Groups"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "tax",
    label: "Tax",
    description: "Income tax, property tax and other dues",
    icon: "AccountBalanceWallet",
    subtags: [
      {
        id: "income_tax",
        label: "Income tax",
        icon: "AccountBalanceWallet"
      },
      {
        id: "property_tax",
        label: "Property tax",
        icon: "Home"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "children",
    label: "Children",
    description: "Education, school and tuition expenses",
    icon: "School",
    subtags: [
      {
        id: "education",
        label: "Education",
        icon: "School"
      },
      {
        id: "coaching",
        label: "Coaching",
        icon: "VolunteerActivism"
      },
      {
        id: "school",
        label: "School",
        icon: "Business"
      },
      {
        id: "college",
        label: "College",
        icon: "AccountBalance"
      },
      {
        id: "tuition",
        label: "Tuition",
        icon: "MenuBook"
      },
      {
        id: "transport",
        label: "Transport",
        icon: "DirectionsBus"
      },
      {
        id: "stationery",
        label: "Stationery",
        icon: "Edit"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "income",
    label: "Income",
    description: "Salary, business, freelancing and other earnings",
    icon: "Work",
    subtags: [
      {
        id: "salary",
        label: "Salary",
        icon: "Work"
      },
      {
        id: "business",
        label: "Business",
        icon: "Business"
      },
      {
        id: "rent",
        label: "Rent",
        icon: "Home"
      },
      {
        id: "software",
        label: "Software",
        icon: "Computer"
      },
      {
        id: "services",
        label: "Services",
        icon: "Build"
      },
      {
        id: "freelancing",
        label: "Freelancing",
        icon: "Laptop"
      },
      {
        id: "trading",
        label: "Trading",
        icon: "ShowChart"
      },
      {
        id: "dividend",
        label: "Dividend",
        icon: "Paid"
      },
      {
        id: "interest",
        label: "Interest",
        icon: "Savings"
      },
      {
        id: "investment",
        label: "Investment returns",
        icon: "Work"
      },
      {
        id: "bonus",
        label: "Bonus",
        icon: "Work"
      },
      {
        id: "commission",
        label: "Commission",
        icon: "Work"
      },
      {
        id: "refund",
        label: "Refund",
        icon: "Work"
      },
      {
        id: "gift",
        label: "Gift",
        icon: "Work"
      },
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  },
  {
    id: "other",
    label: "Other",
    description: "Anything else",
    icon: "MoreHoriz",
    subtags: [
      {
        id: "other",
        label: "Other",
        icon: "MoreHoriz"
      }
    ]
  }
] as const;

export const TAG_IDS = [
  "food_and_drinks",
  "transport",
  "fuel",
  "shopping",
  "groceries",
  "home",
  "entertainment",
  "events",
  "travel",
  "medical",
  "personal",
  "fitness",
  "services",
  "bills",
  "subscriptions",
  "emi",
  "investment",
  "support",
  "tax",
  "children",
  "income",
  "other"
] as const;
export type TagId = (typeof TAG_IDS)[number];

export const SUBTAG_IDS = [
  "eating_out",
  "food_delivery",
  "liquor",
  "beverages",
  "tiffin",
  "snacks",
  "other",
  "cab",
  "auto",
  "train",
  "flight",
  "bus",
  "metro",
  "bike_taxi",
  "fastag",
  "toll",
  "lounge",
  "cng",
  "petrol",
  "diesel",
  "ev_charge",
  "clothes",
  "footwear",
  "electronics",
  "festival",
  "books",
  "household",
  "jewellery",
  "furniture",
  "utensils",
  "vehicle",
  "cosmetics",
  "devotional",
  "gift",
  "delivery",
  "dmart",
  "vegetables",
  "fruits",
  "meat",
  "eggs",
  "dairy",
  "essentials",
  "maintenance",
  "decor",
  "repair",
  "pest_control",
  "movies",
  "shows",
  "sports",
  "bowling",
  "drive",
  "wedding",
  "party",
  "spiritual",
  "donation",
  "birthday",
  "anniversary",
  "ceremony",
  "meeting",
  "appointment",
  "trip",
  "breakfast",
  "meal",
  "activities",
  "hotel",
  "transport",
  "medicines",
  "hospital",
  "clinic",
  "lab_tests",
  "hygiene",
  "self_care",
  "grooming",
  "hobbies",
  "education",
  "gym",
  "yoga",
  "turf",
  "coaching",
  "equipment",
  "nutrition",
  "plumber",
  "electrician",
  "laundry",
  "mechanic",
  "legal",
  "logistics",
  "fees",
  "mobile_recharge",
  "postpaid_bill",
  "credit_card",
  "rent",
  "water",
  "electricity",
  "gas",
  "internet",
  "househelp",
  "cook",
  "insurance",
  "software",
  "ott",
  "ai_agent",
  "app",
  "house",
  "personal",
  "gold",
  "business",
  "mortgage",
  "loan_repayment",
  "mutual_fund",
  "stocks",
  "rd",
  "fd",
  "pf",
  "real_estate",
  "crypto",
  "emergency_fund",
  "retirement",
  "parents",
  "spouse",
  "kids",
  "friends",
  "income_tax",
  "property_tax",
  "school",
  "college",
  "tuition",
  "stationery",
  "salary",
  "services",
  "freelancing",
  "trading",
  "dividend",
  "interest",
  "investment",
  "bonus",
  "commission",
  "refund"
] as const;
export type SubtagId = (typeof SUBTAG_IDS)[number];

export const TAG_SUBTAGS = {
  food_and_drinks: [
    "eating_out",
    "food_delivery",
    "liquor",
    "beverages",
    "tiffin",
    "snacks",
    "other"
  ],
  transport: [
    "cab",
    "auto",
    "train",
    "flight",
    "bus",
    "metro",
    "bike_taxi",
    "fastag",
    "toll",
    "lounge",
    "other"
  ],
  fuel: [
    "cng",
    "petrol",
    "diesel",
    "ev_charge",
    "other"
  ],
  shopping: [
    "clothes",
    "footwear",
    "electronics",
    "festival",
    "books",
    "household",
    "jewellery",
    "furniture",
    "utensils",
    "vehicle",
    "cosmetics",
    "devotional",
    "gift",
    "other"
  ],
  groceries: [
    "delivery",
    "dmart",
    "vegetables",
    "fruits",
    "meat",
    "eggs",
    "dairy",
    "other"
  ],
  home: [
    "essentials",
    "maintenance",
    "decor",
    "repair",
    "pest_control",
    "other"
  ],
  entertainment: [
    "movies",
    "shows",
    "sports",
    "bowling",
    "drive",
    "other"
  ],
  events: [
    "wedding",
    "party",
    "spiritual",
    "donation",
    "birthday",
    "anniversary",
    "ceremony",
    "festival",
    "meeting",
    "appointment",
    "other"
  ],
  travel: [
    "trip",
    "breakfast",
    "meal",
    "activities",
    "hotel",
    "transport",
    "other"
  ],
  medical: [
    "medicines",
    "hospital",
    "clinic",
    "lab_tests",
    "hygiene",
    "other"
  ],
  personal: [
    "self_care",
    "grooming",
    "hobbies",
    "education",
    "other"
  ],
  fitness: [
    "gym",
    "yoga",
    "turf",
    "coaching",
    "equipment",
    "nutrition",
    "other"
  ],
  services: [
    "plumber",
    "electrician",
    "laundry",
    "mechanic",
    "legal",
    "logistics",
    "fees",
    "other"
  ],
  bills: [
    "mobile_recharge",
    "postpaid_bill",
    "credit_card",
    "rent",
    "water",
    "electricity",
    "gas",
    "internet",
    "househelp",
    "cook",
    "insurance",
    "other"
  ],
  subscriptions: [
    "software",
    "ott",
    "ai_agent",
    "app",
    "other"
  ],
  emi: [
    "electronics",
    "house",
    "vehicle",
    "education",
    "personal",
    "gold",
    "business",
    "mortgage",
    "credit_card",
    "loan_repayment",
    "other"
  ],
  investment: [
    "mutual_fund",
    "stocks",
    "gold",
    "rd",
    "fd",
    "pf",
    "real_estate",
    "crypto",
    "emergency_fund",
    "retirement",
    "business",
    "other"
  ],
  support: [
    "parents",
    "spouse",
    "kids",
    "friends",
    "other"
  ],
  tax: [
    "income_tax",
    "property_tax",
    "other"
  ],
  children: [
    "education",
    "coaching",
    "school",
    "college",
    "tuition",
    "transport",
    "stationery",
    "other"
  ],
  income: [
    "salary",
    "business",
    "rent",
    "software",
    "services",
    "freelancing",
    "trading",
    "dividend",
    "interest",
    "investment",
    "bonus",
    "commission",
    "refund",
    "gift",
    "other"
  ],
  other: [
    "other"
  ]
} as const;

/** The one icon used by every category's "Other" entry. */
export const OTHER_SUBTAG_ID = "other";

/** All icon keys used by the catalog. The UI maps these to uireload icons in one place. */
export const ICON_KEYS = [
  "Restaurant",
  "DeliveryDining",
  "LocalBar",
  "LocalCafe",
  "LunchDining",
  "Cookie",
  "MoreHoriz",
  "DirectionsCar",
  "LocalTaxi",
  "TwoWheeler",
  "Train",
  "Flight",
  "DirectionsBus",
  "Subway",
  "Payments",
  "Toll",
  "AirlineSeatReclineNormal",
  "LocalGasStation",
  "Bolt",
  "ShoppingBag",
  "Checkroom",
  "DirectionsWalk",
  "Devices",
  "Celebration",
  "MenuBook",
  "House",
  "Diamond",
  "Chair",
  "Kitchen",
  "Spa",
  "TempleHindu",
  "ShoppingCart",
  "Store",
  "LocalFlorist",
  "Apple",
  "Egg",
  "LocalDrink",
  "Home",
  "Build",
  "AutoAwesome",
  "Construction",
  "BugReport",
  "Movie",
  "Theaters",
  "SportsSoccer",
  "Sports",
  "Event",
  "Cake",
  "FreeBreakfast",
  "Hiking",
  "Hotel",
  "LocalHospital",
  "Medication",
  "MedicalServices",
  "Biotech",
  "Sanitizer",
  "Person",
  "ContentCut",
  "Palette",
  "School",
  "FitnessCenter",
  "SelfImprovement",
  "VolunteerActivism",
  "LocalDining",
  "Plumbing",
  "LocalLaundryService",
  "Gavel",
  "LocalShipping",
  "Receipt",
  "PhoneAndroid",
  "CreditCard",
  "WaterDrop",
  "Wifi",
  "Subscriptions",
  "Computer",
  "LiveTv",
  "SmartToy",
  "Apps",
  "AccountBalance",
  "TrendingUp",
  "ShowChart",
  "QueryStats",
  "MonetizationOn",
  "Savings",
  "AccountBalanceWallet",
  "Apartment",
  "CurrencyBitcoin",
  "FamilyRestroom",
  "ChildCare",
  "Groups",
  "Business",
  "Edit",
  "Work",
  "Laptop",
  "Paid"
] as const;
export type IconKey = (typeof ICON_KEYS)[number];
