// ============================================================
// CMA Language switcher (বাংলা / English)
// - Menu-te shobar sheshe "Language" item (?page=language):
//   ekhane বাংলা (main, default) ba English bechhe neoa jay.
//   Choice localStorage-e thake (cma_lang), prottek page-e
//   load-er shomoy apply hoy.
// - English mode-e site-er UI Bangla theke English-e bodlay —
//   SHUDHU exact UI label match kore (pura text node), tai
//   sentence/content (post, comment, lesson lekha) bodlay na.
// - BAD (kokhono translate hobe na):
//   (1) Exam question paper + result sheet — page
//       online-exam-start-* hole #pageContent purota skip.
//   (2) Message conversation — .cma-chat-messages-er vitore.
//   (3) Community post/comment-er lekha — .cma-post-caption,
//       .cma-comment-content-er vitore.
//   (4) Guide PDF viewer — .gd-viewer-er vitore.
// - Bangla-e firle ager lekha ferot ashe (original WeakMap-e
//   rakha thake). js/push.js theke load hoy (window.CMALanguage).
// ============================================================
(function () {
  "use strict";

  var KEY = "cma_lang";

  var DICT = {
    // Header / nav
    "কোর্সসমূহ": "Courses",
    "লগইন": "Login",
    "লগইন করো": "Log in",
    // Homepage
    "এক্সাম প্রস্তুতি": "Exam Preparation",
    "লাইভ ক্লাস": "Live Classes",
    "ফ্রি ক্লাস": "Free Classes",
    "ভিডিও ক্লাস": "Video Classes",
    "শিক্ষার্থীরা যা বলছে": "What Students Say",
    "শিক্ষার্থীর অভিজ্ঞতা": "Student Stories",
    "গেম চেঞ্জার ২.০": "Game Changer 2.0",
    "সব দেখো": "See All",
    "সব দেখো →": "See All →",
    "বিস্তারিত দেখো": "See Details",
    "ভর্তি হও": "Enroll Now",
    // Common states
    "লোড হচ্ছে…": "Loading…",
    "লোড হচ্ছে...": "Loading...",
    "লোড হচ্ছে": "Loading",
    "ডেটা লোড করা যায়নি।": "Could not load data.",
    "ডেটা লোড করা যায়নি:": "Could not load data:",
    "ডেটা লোড করা যায়নি। পরে আবার চেষ্টা করো।": "Could not load data. Please try again later.",
    "কিছু পাওয়া যায়নি।": "Nothing found.",
    "কিছু ভুল হয়েছে, আবার চেষ্টা করো": "Something went wrong, please try again",
    "আবার চেষ্টা করো": "Try Again",
    "পেজটি পাওয়া যায়নি": "Page Not Found",
    "দুঃখিত, পেজটি খুঁজে পাওয়া যায়নি।": "Sorry, this page could not be found.",
    // Navigation / actions
    "← পেছনে যাও": "← Go Back",
    "← হোমে ফিরে যাও": "← Back to Home",
    "← আগের ধাপ": "← Previous Step",
    "← সব পরীক্ষা": "← All Exams",
    "নির্বাচন করো": "Select",
    "নির্বাচিত:": "Selected:",
    "গ্রুপ নির্বাচন করো": "Select a Group",
    "তোমার গ্রুপটি বেছে নাও": "Choose Your Group",
    "ক্লাস": "Class",
    "অধ্যায়": "Chapter",
    "অধ্যায়ের নাম": "Chapter Name",
    "পরীক্ষা": "Exam",
    "পরীক্ষাসমূহ": "Exams",
    "পরীক্ষার নাম": "Exam Name",
    "পোস্ট": "Post",
    "পূর্ণমান": "Full Marks",
    "নম্বর": "Marks",
    "প্রশ্ন": "Question",
    "নতুন প্রশ্ন": "New Question",
    "উৎস (বোর্ড/সাল)": "Source (Board/Year)",
    "সঠিক উত্তর:": "Correct Answer:",
    "সঠিক উত্তর নির্বাচন করো।": "Select the correct answer.",
    "-এর প্রশ্ন ও সব অপশন পূরণ করো।": "Fill in the question and all its options.",
    "এডিট": "Edit",
    "ডিলিট": "Delete",
    "ডিলিট হয়নি:": "Not deleted:",
    "মুছে ফেলো": "Delete",
    "কমেন্টটি মুছে ফেলবে?": "Delete this comment?",
    "বাতিল": "Cancel",
    "সেভ করো": "Save",
    "সেভ হয়নি:": "Not saved:",
    "পাঠাও": "Send",
    "কমেন্ট করতে": "To comment",
    "কমেন্ট করা যায়নি। আবার চেষ্টা করো।": "Could not post the comment. Please try again.",
    "এখনো কোনো কমেন্ট নেই।": "No comments yet.",
    "পোস্ট ডিলিট হয়েছে।": "Post deleted.",
    "Community profile দেখো": "View Community Profile",
    "স্টুডেন্টদের দেখাও": "Show to Students",
    "ভিডিও শীঘ্রই যুক্ত করা হবে": "Videos will be added soon",
    "এই ব্যাচের ক্লাস শীঘ্রই আসছে": "Classes for this batch are coming soon",
    "তথ্য নিশ্চিত করো": "Confirm Your Information",
    "তোমার পুরো নাম": "Your Full Name",
    "তোমার ইমেইল": "Your Email",
    "মোবাইল নম্বর": "Mobile Number",
    "তোমার স্কুল বা কলেজের নাম": "Your School or College Name",
    "কোর্সে প্রবেশের আগে তোমার তথ্যগুলো পূরণ করো।": "Please fill in your information before entering the course.",
    "৮ থেকে ২০ অক্ষরের একটি বৈধ ফোন নম্বর দাও।": "Enter a valid phone number with 8 to 20 digits.",
    "ক্লাস, কোর্স বা সাবজেক্ট খুঁজুন…": "Search classes, courses or subjects…",
    "কী খুঁজতে চাও?": "What are you looking for?",
    "চ্যাট হিস্ট্রি": "Chat History",
    "Gift খুলো": "Open Gift",
    "⬇ PDF ডাউনলোড": "⬇ Download PDF",
    "PDF লোড হচ্ছে...": "Loading PDF...",
    "PDF লোড করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করো।": "Could not load the PDF. Check your internet and try again.",
    "PDF যুক্ত আছে": "PDF Attached",
    "PDF যুক্ত হয়নি": "No PDF Attached",
    "PDF Upload (ঐচ্ছিক)": "PDF Upload (Optional)",
    "ইম্পরট্যান্ট প্র্যাকটিস শিট": "Important Practice Sheet",
    "চ্যাপ্টারের নাম বা নম্বর খোঁজো…": "Search chapter name or number…",
    "এই চ্যাপ্টারের পরীক্ষাগুলো বেছে নাও": "Choose the exams of this chapter",
    "এই চ্যাপ্টারে এখনো কোনো পোস্ট যুক্ত হয়নি।": "No posts have been added to this chapter yet.",
    "কোনো চ্যাপ্টার বা পোস্ট পাওয়া যায়নি।": "No chapter or post found.",
    "চ্যাপ্টারটি পাওয়া যায়নি।": "Chapter not found.",
    "টি সাবজেক্ট — তোমার সাবজেক্টটি বেছে নাও": "Subjects — Choose Your Subject",
    "টি চ্যাপ্টার — তোমার শেখার যাত্রা শুরু করো": "Chapters — Start Your Learning Journey",
    "এই সাবজেক্টে এখনো কোনো চ্যাপ্টার যুক্ত হয়নি।": "No chapters have been added to this subject yet.",
    "— সাবজেক্ট": "— Subject",
    ") — সাবজেক্ট": ") — Subject",
    "টি MCQ •": "MCQs •",
    "মিনিট •": "min •",
    "মিনিট": "minutes",
    "ঘণ্টা": "hours",
    "সেকেন্ড": "seconds",
    "পয়েন্ট": "Points",
    "ফোন": "Phone",
    // Class
    "ষষ্ঠ শ্রেণি": "Class 6",
    "সপ্তম শ্রেণি": "Class 7",
    "অষ্টম শ্রেণি": "Class 8",
    "নবম শ্রেণি": "Class 9",
    "দশম শ্রেণি": "Class 10",
    "একাদশ–দ্বাদশ": "Class 11–12",
    // Group
    "মানবিক": "Humanities",
    "বিজ্ঞান": "Science",
    "ব্যবসায় শিক্ষা": "Business Studies",
    // Subject
    "বাংলা": "Bengali",
    "ইংরেজি": "English",
    "গণিত": "Mathematics",
    "সাধারণ গণিত": "General Mathematics",
    "উচ্চতর গণিত": "Higher Mathematics",
    "পদার্থবিজ্ঞান": "Physics",
    "রসায়ন": "Chemistry",
    "জীববিজ্ঞান": "Biology",
    "তথ্য ও যোগাযোগ প্রযুক্তি": "ICT",
    "বাংলাদেশ ও বিশ্বপরিচয়": "Bangladesh & Global Studies",
    "ধর্ম ও নৈতিক শিক্ষা": "Religion & Moral Education",
    "শারীরিক শিক্ষা ও স্বাস্থ্য": "Physical Education & Health",
    "শারীরিক শিক্ষা, স্বাস্থ্যবিজ্ঞান ও খেলাধুলা": "Physical Education, Health Science & Sports",
    "কৃষিশিক্ষা": "Agriculture",
    "গার্হস্থ্যবিজ্ঞান": "Home Science",
    "চারু ও কারুকলা": "Arts & Crafts",
    "চারুকলা": "Fine Arts",
    "কর্ম ও জীবনমুখী শিক্ষা": "Work & Life-Oriented Education",
    "ক্যারিয়ার শিক্ষা": "Career Education",
    "হিসাববিজ্ঞান": "Accounting",
    "ফিন্যান্স, ব্যাংকিং ও বিমা": "Finance, Banking & Insurance",
    "ফিন্যান্স ও ব্যাংকিং": "Finance & Banking",
    "অর্থনীতি": "Economics",
    "ইতিহাস": "History",
    "বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা": "History of Bangladesh & World Civilization",
    "ভূগোল": "Geography",
    "ভূগোল ও পরিবেশ": "Geography & Environment",
    "পৌরনীতি ও নাগরিকতা": "Civics & Citizenship",
    "পৌরনীতি ও সুশাসন": "Civics & Good Governance",
    "সমাজবিজ্ঞান": "Sociology",
    "সমাজকর্ম": "Social Work",
    "যুক্তিবিদ্যা": "Logic",
    "মনোবিজ্ঞান": "Psychology",
    "পরিসংখ্যান": "Statistics",
    "ইসলাম শিক্ষা": "Islamic Studies",
    "ইসলামের ইতিহাস ও সংস্কৃতি": "History & Culture of Islam",
    "সাধারণ বিজ্ঞান": "General Science",
    "ব্যবসায় উদ্যোগ": "Business Entrepreneurship",
    "ব্যবসায় সংগঠন ও ব্যবস্থাপনা": "Business Organization & Management",
    "উৎপাদন ব্যবস্থাপনা ও বিপণন": "Production Management & Marketing",
    "পর্যটন ও আতিথেয়তা": "Tourism & Hospitality",
    "মানবসম্পদ ব্যবস্থাপনা": "Human Resource Management",
    "ভৌত জগৎ ও পরিমাপ": "Physical World & Measurement",
    "মৃত্তিকা বিজ্ঞান": "Soil Science",
    "ক্রীড়া": "Sports",
    "সংগীত": "Music",
    "নৃবিজ্ঞান": "Anthropology",
    // Option letters (set ক/খ/গ/ঘ — exam page-e bad, tai nirapod)
    "ক": "A",
    "খ": "B",
    "গ": "C",
    "ঘ": "D",
    // Homepage hero (h1 duita node-e vag kora — miliye porle
    // "CMA, your trusted partner in fulfilling the dreams of
    // Bangladesh's students" hoy)
    "CMA, বাংলাদেশের শিক্ষার্থীদের স্বপ্ন পূরণে": "CMA, your trusted partner in fulfilling the dreams of",
    "বিশ্বস্ত সহযোগী": "Bangladesh's students",
    // Class section
    "৬ষ্ঠ-দ্বাদশ শ্রেণির": "Classes 6–12",
    "বছরভিত্তিক চিরন্তন এক্সাম প্রস্তুতি": "Year-wise Chironton Exam Preparation",
    "তোমার ক্লাসটি সিলেক্ট করো": "Select your class",
    "১১–১২": "11–12",
    // Free classes section
    "আমাদের সকল": "All Our",
    "ফ্রি ক্লাসসমূহ": "Free Classes",
    "SSC ও HSC-এর নির্বাচিত ভিডিও ক্লাস": "Selected video classes for SSC and HSC",
    // Nexa AI section
    "পড়াশোনার স্মার্ট সঙ্গী": "Your Smart Study Companion",
    "যেকোনো বিষয়ের প্রশ্ন করো, কঠিন বিষয় বুঝে নাও সহজভাবে। শেখার পথে Nexa AI থাকবে তোমার পাশে।": "Ask questions on any subject and understand difficult topics easily. Nexa AI will be by your side on your learning journey.",
    "এখনই প্রশ্ন জিজ্ঞেস করো": "Ask a Question Now",
    "ফটোসিন্থেসিস সহজ করে বুঝিয়ে দাও": "Explain photosynthesis in a simple way",
    // Teachers section
    "প্রতিটি বিষয়ে": "Experienced Teachers in",
    "অভিজ্ঞ শিক্ষক": "Every Subject",
    // Footer
    "শেখা, দক্ষতা ও আত্মবিশ্বাসের মাধ্যমে শিক্ষার্থীদের এগিয়ে নেওয়ার একটি উদ্যোগ। অভিজ্ঞ শিক্ষক, গুছানো ক্লাস আর নিয়মিত প্র্যাকটিসের মাধ্যমে আমরা প্রতিটি শিক্ষার্থীকে তার লক্ষ্যে পৌঁছাতে সাহায্য করি।": "An initiative to move students forward through learning, skills and confidence. With experienced teachers, organized classes and regular practice, we help every student reach their goal.",
    "Helping learners build a brighter future. অভিজ্ঞ শিক্ষক ও আধুনিক পদ্ধতিতে একাডেমিক ও অ্যাডমিশন প্রস্তুতি।": "Helping learners build a brighter future. Academic and admission preparation with experienced teachers and modern methods.",
    // Feature chips / search
    "ম্যাটেরিয়ালস": "Materials",
    "কমিউনিটি": "Community",
    "খুঁজুন": "Search",
    "যেমন: ৯ম শ্রেণি গণিত…": "e.g. Class 9 Mathematics…",
    "যেমন: HSC ইংরেজি…": "e.g. HSC English…",
    // Homepage — hero subline + CTA
    "তোমার একাডেমি যাত্রায় প্রতিটি ধাপে পাশে আছে Change Maker": "Change Maker is beside you at every step of your academy journey",
    "শুরু করো": "Get Started",
    "লিখছি...": "Writing...",
    // Homepage — Game Changer / course cards
    "ক্লাস বেছে নিয়ে ফ্রি কোর্সগুলো দেখো": "Choose a class to see the free courses",
    "SSC প্রস্তুতি কোর্স": "SSC Preparation Course",
    "HSC প্রস্তুতি কোর্স": "HSC Preparation Course",
    "ভর্তি প্রস্তুতি কোর্স": "Admission Preparation Course",
    // Homepage — reviews heading (duita node: "শিক্ষার্থীরা যা" + "বলছে")
    "শিক্ষার্থীরা যা": "What Students",
    "বলছে": "Say",
    "শিক্ষার্থীর অভিজ্ঞতা": "Student Experiences",
    "শীঘ্রই আসছে": "Coming Soon",
    "তোমার গল্পও হতে পারে পরের সাফল্যের গল্প": "Your story could be the next success story",
    "আজই শুরু করো": "Start Today",
    "সবাইকে দেখো": "See Everyone",
    // Homepage — FAQ heading (duita node) + Q&A
    "সাধারণ": "Frequently Asked",
    "জিজ্ঞাসা": "Questions",
    "যা জানতে চাও, এক নজরে": "Everything you want to know, at a glance",
    "কীভাবে শুরু করব?": "How do I start?",
    "“শুরু করো” বাটনে ক্লিক করে অ্যাকাউন্ট খুলে নাও, তারপর তোমার ক্লাস ও কোর্স বেছে নাও।": "Click the \"Get Started\" button to create an account, then pick your class and course.",
    "অনলাইন পরীক্ষা কীভাবে দেব?": "How do I take an online exam?",
    "Exam সেকশন থেকে তোমার শ্রেণি বেছে নিয়ে অনলাইন পরীক্ষা দিতে পারবে।": "Choose your class from the Exam section and you can take the online exam.",
    "কমিউনিটিতে কীভাবে যুক্ত হব?": "How do I join the Community?",
    "আগে লগইন করো, তারপর কমিউনিটি বাটন থেকে সরাসরি যুক্ত হতে পারবে।": "Log in first, then you can join directly from the Community button.",
    "CMA-তে কি ফ্রি কোর্স আছে?": "Does CMA have free courses?",
    "হ্যাঁ, SSC ও HSC-এর নির্বাচিত ফ্রি কোর্স ও ভিডিও ক্লাস দিয়ে তুমি শুরু করতে পারো।": "Yes, you can start with selected free courses and video classes for SSC and HSC.",
    // Homepage — Community section
    "যুক্ত হও": "Join",
    "আমাদের সাথে": "Us",
    "আমাদের শেখার কমিউনিটির অংশ হও — ক্লাসের আপডেট, টিপস আর নতুন কোর্সের খবর সবার আগে পাও।": "Become part of our learning community — get class updates, tips and news about new courses before anyone else.",
    "কমিউনিটি ও নোটিশ": "Community & Notices",
    "ফলো করো, আপডেটে থাকো": "Follow and stay updated",
    "ফ্রি ক্লাস ও লাইভ দেখো": "Watch free classes and live sessions",
    // Homepage — app section
    "মোবাইল অ্যাপ": "Mobile App",
    "এখুনি ডাউনলোড করো": "Download Now",
    "আমাদের এন্ড্রয়েড অ্যাপ": "Our Android App",
    "এবং তোমার একাডেমিক জার্নি শুরু কর CMA-এর সাথে।": "And start your academic journey with CMA.",
    // Homepage — footer
    "অফিস সময়": "Office Hours",
    "শনি – বৃহস্পতি, সকাল ৮টা – বিকাল ৪টা": "Saturday – Thursday, 8 AM – 4 PM",
    "ইমেইল": "Email",
    "ঠিকানা ব্রাঞ্চ-১": "Address Branch-1",
    "ঠিকানা ব্রাঞ্চ-২": "Address Branch-2",
    "মাদানী সিএনজি পাম্প সংলগ্ন, BRB ভবনের ৩য় তলায়, ত্রিশাল, ময়মনসিংহ": "Beside Madani CNG Pump, 3rd floor of BRB Building, Trishal, Mymensingh",
    "আব্দুল হাই কমপ্লেক্স, মেয়র মার্কেটের বিপরীত পাশে ৩য় তলায়, ত্রিশাল, ময়মনসিংহ": "Abdul Hai Complex, opposite Mayor Market, 3rd floor, Trishal, Mymensingh",
    "হোয়াটসঅ্যাপ": "WhatsApp",
    "শিক্ষকের নাম": "Teacher's Name",
    "বিষয় • পরিচিতি": "Subject • Introduction",
    "প্রধান ফিচার": "Main Features",
    "ডেমো": "Demo",
    // Search placeholders (header + page search)
    "যেমন: SSC পদার্থবিজ্ঞান…": "e.g. SSC Physics…",
    "এই পেজে খুঁজুন…": "Search this page…",
    // Free-class subject links
    "ইংরেজি — ফ্রি ক্লাস": "English — Free Classes",
    "জীববিজ্ঞান — ফ্রি ক্লাস": "Biology — Free Classes",
    "পদার্থবিজ্ঞান — ফ্রি ক্লাস": "Physics — Free Classes",
    "বাংলা — ফ্রি ক্লাস": "Bengali — Free Classes",
    "রসায়ন — ফ্রি ক্লাস": "Chemistry — Free Classes",
    "সাধারণ গণিত — ফ্রি ক্লাস": "General Mathematics — Free Classes",
    // Video / misc
    "ভিডিও": "Video",
    "এই ভিডিওর লিংকটি এখানে চালানো যাচ্ছে না।": "This video cannot be played here.",
    // Guide section UI (PDF nije bad — shudhu UI)
    "গাইড": "Guides",
    "গাইড খুঁজুন...": "Search guides...",
    "তোমার প্রয়োজনীয় গাইড ও নোট খুঁজে নাও।": "Find the guides and notes you need.",
    "এখনো কোনো গাইড যোগ করা হয়নি।": "No guides have been added yet.",
    "Chapter পাওয়া যায়নি।": "Chapter not found.",
    "Subject পাওয়া যায়নি।": "Subject not found.",
    "পোস্টটি পাওয়া যায়নি।": "Post not found.",
    "পেজটি পাওয়া যায়নি।": "Page not found.",
    "এই Chapter-এর PDF এখনো যোগ করা হয়নি।": "The PDF for this chapter has not been added yet.",
    "এই Subject-এ এখনো কোনো Chapter যোগ করা হয়নি।": "No chapters have been added to this subject yet.",
    "এই পোস্টে এখনো কিছু যোগ করা হয়নি।": "Nothing has been added to this post yet.",
    "PDF শীঘ্রই আসছে।": "PDF coming soon.",
    "PDF নোট": "PDF Notes",
    "PDF নোট দেখো": "View PDF Notes",
    "সম্পূর্ণ গাইডটি দেখো ও ডাউনলোড করো।": "View and download the complete guide.",
    // Community UI notices (post/comment-er lekha na — shudhu notice/button)
    "Comment পাঠানো যায়নি। আবার চেষ্টা করো।": "Could not send the comment. Please try again.",
    "Reaction দেওয়া যায়নি। আবার চেষ্টা করো।": "Could not add the reaction. Please try again.",
    "আগে Comment লিখো।": "Write a comment first.",
    "কিছু লিখো অথবা একটি ছবি নির্বাচন করো।": "Write something or choose a photo.",
    "তুমি কি নিজের এই Post Delete করতে চাও?": "Do you want to delete your post?",
    "শুধু Image নির্বাচন করা যাবে।": "Only images can be selected.",
    // Admission / class-prep UI
    "MCQ প্র্যাকটিস": "MCQ Practice",
    "PDF ও ছবি": "PDF & Images",
    "আরও ক্লাস": "More Classes",
    "এখনো কোনো ক্লাস যুক্ত হয়নি।": "No classes have been added yet.",
    "এখনো কোনো প্র্যাকটিস শিট যুক্ত হয়নি।": "No practice sheets have been added yet.",
    "কোনো প্র্যাকটিস শিট পাওয়া যায়নি।": "No practice sheet found.",
    "ক্লাস লোড করা যায়নি।": "Could not load classes.",
    "ক্লাসটি পাওয়া যায়নি।": "Class not found.",
    "ক্লাসসমূহ": "Classes",
    "খুলে দেখো": "Open to View",
    "প্র্যাকটিস শিট": "Practice Sheet",
    "প্র্যাকটিস শিট খোঁজো…": "Search practice sheets…",
    "প্র্যাকটিস শিটটি পাওয়া যায়নি।": "Practice sheet not found.",
    "ভিডিও ক্লাস ও লেকচার": "Video Classes & Lectures",
    "সাবজেক্ট ও চ্যাপ্টার অনুযায়ী": "By Subject & Chapter",
    "সাবজেক্ট তালিকা লোড করা যায়নি।": "Could not load the subject list.",
    "এই পোস্টে এখনো কোনো ফাইল যুক্ত হয়নি।": "No file has been added to this post yet.",
    "দিন": "days",
    "কী নিয়ে প্রস্তুতি নিতে চাও?": "What do you want to prepare for?",
    "ভর্তি প্রস্তুতিতে প্রবেশের আগে তোমার তথ্যগুলো পূরণ করো।": "Please fill in your information before entering admission preparation.",
    "ভর্তি প্রস্তুতির ক্লাসগুলো বেছে নাও": "Choose the admission preparation classes",
    "Admission — গ্রুপ": "Admission — Group",
    "Admission Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the Admission Course.",
    "Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the course.",
    "আমি নিশ্চিত করছি যে দেওয়া তথ্য সঠিক এবং কোর্সে অংশ নেওয়ার জন্য সম্মতি দিচ্ছি।": "I confirm that the information given is correct and I agree to participate in the course.",
    "আমি নিশ্চিত করছি যে দেওয়া তথ্য সঠিক এবং ফ্রি কোর্সে অংশ নেওয়ার জন্য সম্মতি দিচ্ছি।": "I confirm that the information given is correct and I agree to participate in the free course.",
    "তোমার দেওয়া তথ্য কোর্সে নিবন্ধনের জন্য সংরক্ষণ করা হবে এবং কেবল অনুমোদিত অ্যাডমিন দেখতে পারবে।": "Your information will be saved for course registration and only an authorized admin can see it.",
    "⬇  ডাউনলোড": "⬇ Download",
    "📄  PDF খুলো": "📄 Open PDF",
    "🖼 ছবি": "🖼 Image",
    "গার্হস্থ্য বিজ্ঞান": "Home Science",
    "বিজ্ঞান ও ব্যবসায় শিক্ষা": "Science & Business Studies",
    "মানবিক ও ব্যবসায় শিক্ষা": "Humanities & Business Studies",
    "প্রকৌশল অঙ্কন ও ওয়ার্কশপ প্র্যাকটিস": "Engineering Drawing & Workshop Practice",
    "Login করে পরীক্ষা দিলে তোমার result সংরক্ষণ হবে।": "If you take the exam after logging in, your result will be saved.",
    "Result সংরক্ষণ করা যায়নি।": "Result could not be saved.",
    // Language page
    "ভাষা বেছে নাও": "Choose Your Language",
    "বাংলা প্রধান ভাষা। English বেছে নিলে পরীক্ষার প্রশ্নপত্র, মেসেজ কথোপকথন আর PDF ছাড়া বাকি সব English-এ দেখাবে।": "Bengali is the main language. If you choose English, everything except exam question papers, message conversations and PDFs will show in English.",
    "প্রধান ভাষা": "Main Language",
    "বর্তমান ভাষা": "Current Language",
    "অনলাইন পরীক্ষা": "Online Exams",
    "APK file download korte chao? Ekhane chap dao": "Want to download the APK file? Tap here",
    "Night mode-e jao": "Switch to Night Mode",
    "Day mode-e jao": "Switch to Day Mode",
    "ষষ্ঠ শ্রেণি Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the Class 6 course.",
    "সপ্তম শ্রেণি Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the Class 7 course.",
    "অষ্টম শ্রেণি Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the Class 8 course.",
    "নবম শ্রেণি Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the Class 9 course.",
    "দশম শ্রেণি Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the Class 10 course.",
    "একাদশ–দ্বাদশ শ্রেণি Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the Class 11–12 course.",
    "একাদশ-দ্বাদশ শ্রেণি Course-এ প্রবেশের জন্য অনুগ্রহ করে তোমার তথ্য নিশ্চিত করো।": "Please confirm your information to enter the Class 11–12 course.",
    "ভাষা": "Language",
    "অ্যাকাউন্ট": "Account",
    "থিম": "Theme",
    "প্রধান ভাষা": "Main Language",
    "বাংলা প্রধান ভাষা। English বেছে নিলে পরীক্ষার প্রশ্নপত্র, মেসেজ কথোপকথন আর PDF ছাড়া বাকি সব English-এ দেখাবে।": "Bengali is the main language. If you choose English, everything except exam question papers, message conversations and PDFs will show in English.",
    "অ্যাকাউন্ট তৈরি করো": "Create Account",
    "লগইন করো": "Log In",
    "লগইন": "Login",
    "সাইন আপ": "Sign Up",
    "একবার অ্যাকাউন্ট করলেই পরীক্ষা, র‍্যাংকিং, পয়েন্ট আর কমিউনিটি — সব খুলে যাবে।": "Create an account once and unlock exams, ranking, points and the community.",
    "পুরো নাম": "Full Name",
    "পাসওয়ার্ড": "Password",
    "পরে করব — Skip করো": "I'll do it later — Skip",
    "থিম বেছে নাও": "Choose Your Theme",
    "যেটা চোখে আরাম লাগে সেটা বেছে নাও — পরে যেকোনো সময় বদলাতে পারবে।": "Pick the one that feels easy on your eyes — you can change it anytime.",
    "হালকা": "Light",
    "গাঢ়": "Dark",
    "← পেছনে যাও": "← Back",
    "এগিয়ে যাও": "Continue",
    "চালিয়ে যাও": "Continue",
    "তুমি লগইন করা আছো": "You're logged in",
    "লগইন সিস্টেম এখনো রেডি না — Skip করে এগিয়ে যাও।": "The login system isn't ready yet — skip ahead.",
    "অ্যাকাউন্ট তৈরি হয়েছে! ইমেইল verify করে লগইন করো।": "Account created! Verify your email, then log in.",
    "পুরো নাম লেখো।": "Please enter your full name.",
    "লগইন হয়নি।": "Login failed.",
    "অ্যাকাউন্ট তৈরি হয়নি।": "Account creation failed.",
  };

  var BN_DIGITS = "০১২৩৪৫৬৭৮৯";
  // Bangla nukta lekha duita form-e hoy: "ড়" (ekta codepoint)
  // ar "ড" + nukta (duita codepoint) — dekhte ek, byte alada.
  // Ami ja likhi ar file-e ja ase, ta na-o milte pare; tai
  // duita kei canonical form-e (ড়/ঢ়/য়) ene milao.
  function canon(s) {
    return s.replace(/\u09a1\u09bc/g, "\u09dc").replace(/\u09a2\u09bc/g, "\u09dd").replace(/\u09af\u09bc/g, "\u09df");
  }
  var NORM = {};
  Object.keys(DICT).forEach(function (k) { NORM[canon(k)] = DICT[k]; });
  var originals = new WeakMap();
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  var SKIP_CLOSEST = ".cma-chat-messages, .cma-post-caption, .cma-comment-content, .gd-viewer, [data-cma-no-translate]";

  function get() {
    try {
      var v = window.localStorage.getItem(KEY);
      return v === "en" ? "en" : "bn";
    } catch (e) {
      return "bn";
    }
  }

  function bnDigits(s) {
    return s.replace(/[\u09E6-\u09EF]/g, function (ch) {
      return String(BN_DIGITS.indexOf(ch));
    });
  }

  function lookup(s) {
    var c = canon(s);
    if (NORM[c]) return NORM[c];
    // Sheshe →/› thakle oita alada kore milao ("সব দেখো →" er moto)
    var m = c.match(/^(.*?)\s*(→|›|»)$/);
    if (m && NORM[m[1]]) return NORM[m[1]] + " " + m[2];
    // Shudhu Bangla shongkha (ar % thakleo) English-e bodlao
    if (/^[\u09E6-\u09EF%]+$/.test(c)) return bnDigits(c);
    return null;
  }

  function isExamPage() {
    return /[?&]page=online-exam-start-/.test(window.location.search || "");
  }

  function shouldSkip(tn) {
    var el = tn.parentElement;
    if (!el) return true;
    if (SKIP_TAGS[el.tagName]) return true;
    // Exam question paper + result sheet: #pageContent purota bad
    if (isExamPage()) {
      var pc = document.getElementById("pageContent");
      if (pc && pc.contains(el)) return true;
    }
    if (el.closest && el.closest(SKIP_CLOSEST)) return true;
    return false;
  }

  // Attribute translation: placeholder, title, aria-label —
  // shobguloi ek-i niyom (original data-* attribute-e rakha).
  // (title = class-prep form-er phone hint; aria-label = theme
  // button "Night mode-e jao" + features "প্রধান ফিচার".)
  var ATTR_SUFFIX = { "placeholder": "ph", "title": "ti", "aria-label": "al" };
  function translateAttr(el, attr) {
    if (!el || !el.getAttribute) return;
    var val = el.getAttribute(attr);
    if (!val) return;
    var en = lookup(val.trim());
    if (en == null) return;
    var suf = ATTR_SUFFIX[attr];
    if (el.getAttribute("data-cma-en-" + suf) === val) return;
    el.setAttribute("data-cma-bn-" + suf, val);
    el.setAttribute("data-cma-en-" + suf, en);
    el.setAttribute(attr, en);
  }
  function restoreAttr(el, attr) {
    if (!el || !el.getAttribute) return;
    var suf = ATTR_SUFFIX[attr];
    var bn = el.getAttribute("data-cma-bn-" + suf);
    var en = el.getAttribute("data-cma-en-" + suf);
    if (bn && en && el.getAttribute(attr) === en) {
      el.setAttribute(attr, bn);
    }
  }

  function applyTo(root) {
    if (get() !== "en" || !root) return;
    if (root.querySelectorAll) {
      var attrEls = root.querySelectorAll("[placeholder], [title], [aria-label]");
      for (var i = 0; i < attrEls.length; i++) {
        translateAttr(attrEls[i], "placeholder");
        translateAttr(attrEls[i], "title");
        translateAttr(attrEls[i], "aria-label");
      }
      if (root.getAttribute) {
        translateAttr(root, "placeholder");
        translateAttr(root, "title");
        translateAttr(root, "aria-label");
      }
    }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(function (tn) {
      if (shouldSkip(tn)) return;
      var s = tn.nodeValue;
      if (!s) return;
      var t = s.trim();
      if (!t) return;
      // Bangla script thakle lookup; Romanized Banglish (jemon
      // "APK file download korte chao? Ekhane chap dao")-o
      // DICT key hote pare — tai shob node-i lookup koro.
      // DICT key na hole lookup null dey, kichu bodlay na.
      var en = lookup(t);
      if (en == null) return;
      if (!originals.has(tn)) originals.set(tn, s);
      tn.nodeValue = s.replace(t, en);
    });
  }

  function restoreAll() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) {
      if (originals.has(n)) n.nodeValue = originals.get(n);
    }
    var attrEls = document.querySelectorAll("[placeholder], [title], [aria-label]");
    for (var i = 0; i < attrEls.length; i++) {
      restoreAttr(attrEls[i], "placeholder");
      restoreAttr(attrEls[i], "title");
      restoreAttr(attrEls[i], "aria-label");
    }
  }

  function set(lang) {
    lang = lang === "en" ? "en" : "bn";
    try { window.localStorage.setItem(KEY, lang); } catch (e) {}
    if (lang === "en") {
      applyTo(document.body);
    } else {
      restoreAll();
    }
    // Language page khola thakle checkmark update koro
    if (window.CMALanguage && window.CMALanguage._rerender) {
      window.CMALanguage._rerender();
    }
  }

  // ---------- Language page (?page=language) ----------
  var CSS = [
    ".lg-back{display:inline-block;margin-bottom:16px;color:#0F1B33;text-decoration:none;font-weight:800;font-size:15.5px;background:#fff;border:1px solid #E2E8F0;border-radius:999px;padding:8px 16px;box-shadow:0 2px 10px rgba(15,27,51,.06)}",
    ".lg-card{max-width:520px;margin:0 auto;background:#fff;border:1px solid #E2E8F0;border-radius:20px;box-shadow:0 4px 24px rgba(15,27,51,.06);padding:28px 24px 24px;text-align:center}",
    ".lg-title{margin:0;color:#0B1F4D;font-size:24px;font-weight:800}",
    ".lg-sub{margin:10px 0 0;color:#64748B;font-size:14px;line-height:1.6}",
    ".lg-opts{margin-top:22px;display:grid;gap:12px}",
    ".lg-opt{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#F8FAFF;border:2px solid #E2E8F0;border-radius:16px;padding:16px 18px;cursor:pointer;font-family:inherit}",
    ".lg-opt.on{border-color:#1D4ED8;background:#E8EFFF}",
    ".lg-opt b{flex:1;color:#0B1F4D;font-size:18px}",
    ".lg-opt span{color:#64748B;font-size:13px;font-weight:700}",
    ".lg-opt i{font-style:normal;color:#1D4ED8;font-size:20px;font-weight:900;width:24px;text-align:center}",
    "@media (max-width:640px){.lg-card{padding:22px 16px 18px}.lg-title{font-size:21px}}"
  ].join("\n");

  var styleDone = false;
  function ensureStyle() {
    if (styleDone) return;
    styleDone = true;
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var lastPage = null;
  function render(page, isCurrent) {
    ensureStyle();
    lastPage = page;
    var root = document.getElementById("pageContent");
    if (!root) return false;
    root.innerHTML = "";

    var back = el("a", "lg-back", "← Back");
    back.href = "?";
    root.appendChild(back);

    var card = el("div", "lg-card");
    card.appendChild(el("h1", "lg-title", "ভাষা বেছে নাও"));
    card.appendChild(el("p", "lg-sub", "বাংলা প্রধান ভাষা। English বেছে নিলে পরীক্ষার প্রশ্নপত্র, মেসেজ কথোপকথন আর PDF ছাড়া বাকি সব English-এ দেখাবে।"));

    var opts = el("div", "lg-opts");
    var cur = get();
    [
      { lang: "bn", label: "বাংলা", tag: "প্রধান ভাষা" },
      { lang: "en", label: "English", tag: "English" }
    ].forEach(function (o) {
      var b = el("button", "lg-opt" + (cur === o.lang ? " on" : ""));
      b.type = "button";
      b.appendChild(el("i", "", cur === o.lang ? "✓" : ""));
      b.appendChild(el("b", "", o.label));
      b.appendChild(el("span", "", o.tag));
      b.addEventListener("click", function () {
        set(o.lang);
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    root.appendChild(card);
    // Notun render howa Bangla node gulo English mode-e sathe
    // sathe translate hoye jabe (observer + ekhanei apply).
    applyTo(root);
    return true;
  }

  // SPA render dhorar jonno observer — notun content ele
  // English mode-e thakle translate koro (debounce kora).
  var timer = null;
  function watch() {
    if (!document.body || !window.MutationObserver) return;
    var mo = new MutationObserver(function (mutations) {
      if (get() !== "en") return;
      // Attribute (placeholder/title/aria-label) bodle gele
      // sathe sathe translate koro — na hole rotating
      // placeholder (search box) majhe majhe Bangla dekhay.
      if (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type === "attributes" && m.target && m.attributeName) {
            translateAttr(m.target, m.attributeName);
          }
        }
      }
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { applyTo(document.body); }, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label"] });
  }

  function init() {
    applyTo(document.body);
    watch();
    // Derite render howa SPA content-er jonno ekbar poreo chalao
    setTimeout(function () { applyTo(document.body); }, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.CMALanguage = {
    get: get,
    set: set,
    apply: function () { applyTo(document.body); },
    render: render,
    _rerender: function () {
      if (lastPage && document.getElementById("pageContent")) render(lastPage);
    }
  };
})();
