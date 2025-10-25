// Pakistani Education Boards organized by province
export const PAKISTANI_BOARDS = {
  federal: [
    { name: "Federal Board (FBISE)", province: "Federal" },
  ],
  punjab: [
    { name: "Bahawalpur Board (BISE Bahawalpur)", province: "Punjab" },
    { name: "Dera Ghazi Khan Board (BISE DG Khan)", province: "Punjab" },
    { name: "Faisalabad Board (BISE Faisalabad)", province: "Punjab" },
    { name: "Gujranwala Board (BISE Gujranwala)", province: "Punjab" },
    { name: "Lahore Board (BISE Lahore)", province: "Punjab" },
    { name: "Multan Board (BISE Multan)", province: "Punjab" },
    { name: "Rawalpindi Board (BISE Rawalpindi)", province: "Punjab" },
    { name: "Sahiwal Board (BISE Sahiwal)", province: "Punjab" },
    { name: "Sargodha Board (BISE Sargodha)", province: "Punjab" },
  ],
  sindh: [
    { name: "Hyderabad Board (BISE Hyderabad)", province: "Sindh" },
    { name: "Karachi Board (Intermediate)", province: "Sindh" },
    { name: "Karachi Board (Secondary)", province: "Sindh" },
    { name: "Larkana Board (BISE Larkana)", province: "Sindh" },
    { name: "Mirpurkhas Board (BISE Mirpurkhas)", province: "Sindh" },
    { name: "Sukkur Board (BISE Sukkur)", province: "Sindh" },
    { name: "Shaheed Benazirabad Board", province: "Sindh" },
  ],
  kpk: [
    { name: "Abbottabad Board (BISE Abbottabad)", province: "KPK" },
    { name: "Bannu Board (BISE Bannu)", province: "KPK" },
    { name: "Dera Ismail Khan Board (BISE DI Khan)", province: "KPK" },
    { name: "Kohat Board (BISE Kohat)", province: "KPK" },
    { name: "Malakand Board (BISE Malakand)", province: "KPK" },
    { name: "Mardan Board (BISE Mardan)", province: "KPK" },
    { name: "Peshawar Board (BISE Peshawar)", province: "KPK" },
    { name: "Swat Board (BISE Swat)", province: "KPK" },
  ],
  balochistan: [
    { name: "Quetta Board (BISE Quetta)", province: "Balochistan" },
    { name: "Khuzdar Board (BISE Khuzdar)", province: "Balochistan" },
    { name: "Turbat Board (BISE Turbat)", province: "Balochistan" },
  ],
  ajk: [
    { name: "Mirpur Board (BISE Mirpur - AJK)", province: "AJK" },
  ],
  private: [
    { name: "Cambridge (O Levels / A Levels)", province: "Private" },
    { name: "Edexcel (O Levels / A Levels)", province: "Private" },
    { name: "Aga Khan University Examination Board", province: "Private" },
  ],
};

// Flatten boards into a single array
export const ALL_BOARDS = Object.values(PAKISTANI_BOARDS).flat();

// Subject groups for different education systems
export const MATRIC_SUBJECTS = {
  compulsory: ["Urdu", "English", "Islamiyat", "Pakistan Studies"],
  science: ["Physics", "Chemistry", "Biology", "Mathematics"],
  computerScience: ["Physics", "Chemistry", "Computer Science", "Mathematics"],
  generalScience: ["General Science", "Mathematics"],
};

export const O_LEVELS_SUBJECTS = {
  compulsory: ["English Language", "Mathematics", "Urdu"],
  sciences: ["Physics", "Chemistry", "Biology", "Computer Science", "Additional Mathematics"],
  humanities: ["Economics", "Business Studies", "Accounting", "Geography", "History", "Sociology"],
  languages: ["Urdu A", "Urdu B", "Islamiyat"],
};

// Common subjects for quick selection
export const COMMON_SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "English",
  "Urdu",
  "Islamiyat",
  "Pakistan Studies",
  "Economics",
  "Business Studies",
  "Accounting",
  "History",
  "Geography",
];

// Grades/Classes
export const GRADES = [
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
  "9th",
  "10th",
  "11th (1st Year)",
  "12th (2nd Year)",
];

// Pakistani Cities (major ones)
export const PAKISTANI_CITIES = [
  "Islamabad",
  "Karachi",
  "Lahore",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Sialkot",
  "Gujranwala",
  "Hyderabad",
  "Bahawalpur",
  "Sargodha",
  "Sukkur",
  "Larkana",
  "Mardan",
  "Abbottabad",
  "Swat",
  "Dera Ghazi Khan",
  "Sahiwal",
  "Other",
];

// Security Questions for password recovery
export const SECURITY_QUESTIONS = [
  "What was the name of your first school?",
  "What is your mother's maiden name?",
  "What was your favorite subject in school?",
  "What is the name of your favorite teacher?",
  "In which city were you born?",
  "What was your childhood nickname?",
];

// Days of week for timetable
export const DAYS_OF_WEEK = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
];

// Notification types
export const NOTIFICATION_TYPES = {
  LIKE: "like",
  COMMENT: "comment",
  MENTION: "mention",
  ANNOUNCEMENT: "announcement",
  TIMETABLE: "timetable",
  NOTE: "note",
};

// Translation strings for English/Urdu
export const TRANSLATIONS = {
  en: {
    appName: "Student Pakistan",
    tagline: "Pakistan's Digital Campus",
    home: "Home",
    notes: "Notes",
    school: "School",
    profile: "Profile",
    search: "Search",
    notifications: "Notifications",
    settings: "Settings",
    logout: "Logout",
    login: "Login",
    signup: "Sign Up",
    student: "Student",
    admin: "School Admin",
    joinAsStudent: "Join as Student",
    joinAsAdmin: "Join as School Admin",
    publicFeed: "Public Feed",
    schoolFeed: "School Feed",
    trending: "Trending",
    post: "Post",
    comment: "Comment",
    like: "Like",
    share: "Share",
    upload: "Upload",
    download: "Download",
    edit: "Edit",
    delete: "Delete",
    save: "Save",
    cancel: "Cancel",
    next: "Next",
    back: "Back",
    skip: "Skip",
    finish: "Finish",
  },
  ur: {
    appName: "اسٹوڈنٹ پاکستان",
    tagline: "پاکستان کا ڈیجیٹل کیمپس",
    home: "ہوم",
    notes: "نوٹس",
    school: "اسکول",
    profile: "پروفائل",
    search: "تلاش کریں",
    notifications: "اطلاعات",
    settings: "ترتیبات",
    logout: "لاگ آؤٹ",
    login: "لاگ ان",
    signup: "سائن اپ",
    student: "طالب علم",
    admin: "اسکول ایڈمن",
    joinAsStudent: "طالب علم کے طور پر شامل ہوں",
    joinAsAdmin: "اسکول ایڈمن کے طور پر شامل ہوں",
    publicFeed: "عوامی فیڈ",
    schoolFeed: "اسکول فیڈ",
    trending: "ٹرینڈنگ",
    post: "پوسٹ",
    comment: "تبصرہ",
    like: "پسند",
    share: "شیئر",
    upload: "اپ لوڈ",
    download: "ڈاؤن لوڈ",
    edit: "ترمیم",
    delete: "حذف کریں",
    save: "محفوظ کریں",
    cancel: "منسوخ کریں",
    next: "اگلا",
    back: "واپس",
    skip: "چھوڑ دیں",
    finish: "ختم",
  },
};
