# ContentSkills — তথ্য যাচাই ও ব্যবহারযোগ্যতা রিপোর্ট

**তারিখ:** ২৯ ডিসেম্বর ২০২৬  
**পর্যালোচনার ভিত্তি:** ব্যবহারকারীর দেওয়া GitHub স্ক্রিনশট এবং `blotato/contentskills`-এর বর্তমান `README.md` ও `docs/GUIDE.md`।

## ১. প্রকল্পটি কী?

ContentSkills হলো AI Agent-ভিত্তিক কনটেন্ট তৈরির একটি ওপেন-সোর্স টুলকিট। এটি এজেন্টকে ভিডিওর storyboard তৈরি, short vertical video বানানো/এডিট করা, কনটেন্ট লেখা এবং প্রকাশনার পরিকল্পনায় সাহায্য করে। ভিডিও তৈরির আগে ওয়েব অ্যাপে storyboard preview দেখা যায়; ব্যবহারকারী নোট দিতে পারেন এবং নিজে অনুমোদন দিলে render শুরু হয়।

Repository: https://github.com/blotato/contentskills  
README: https://github.com/blotato/contentskills/blob/main/README.md  
Guide: https://github.com/blotato/contentskills/blob/main/docs/GUIDE.md  
Project site: https://www.blotato.com/

## ২. স্ক্রিনশটে যা দেখা যায়

- GitHub repository: `blotato/contentskills`
- Public repository, `main` branch
- About অংশে AI Agent-এর জন্য ভিডিও তৈরি/এডিট, script writing, effects, social posting এবং DM automation-এর কথা বলা হয়েছে।
- README-তে short vertical video, storyboard review web app, writing skills, themes/effects/transitions এবং agent workflow দেখানো হয়েছে।

স্ক্রিনশটের সংখ্যাগুলো (যেমন stars/forks) পরিবর্তনশীল; এগুলোকে স্থায়ী তথ্য হিসেবে ধরা হয়নি।

## ৩. বর্তমান README ও Guide থেকে যাচাই করা ফিচার

1. **ভিডিও:** topic বা script থেকে short vertical video তৈরি; talking-head clip এডিট; faceless ভিডিওতে built-in voice ব্যবহার।
2. **Storyboard approval:** এজেন্ট storyboard ও preview link দেয়। ব্যবহারকারী scene review, note, approve করতে পারেন। এজেন্ট নিজে approval দিতে পারে না।
3. **Review ও revision:** ভিডিও দেখার পর নির্দিষ্ট অংশে note, cut বা revision request দেওয়া যায়।
4. **Visual library:** themes, effects, captions, charts, transitions, sounds এবং app-style visuals।
5. **Writing skills:** brand brief, post writer, grader, hooks, repurpose এবং scheduling/weekly content planning।
6. **Local-first setup:** নিজের কম্পিউটারে চালালে ভিডিও ও সেটিংস স্থানীয় `.data/` ফোল্ডারে থাকে; README বলছে এই মোডে কিছু আপলোড করা হয় না।
7. **Agent support:** README-তে Claude Code, ChatGPT desktop, ChatGPT Codex, Cursor, Gemini CLI এবং GitHub Copilot-এর official support উল্লেখ আছে; অন্য agent-ও কাজ করতে পারে বলে প্রকল্পটি জানায়।
8. **Social posting:** README-তে Blotato-এর মাধ্যমে Instagram ও TikTok-এ পোস্ট করার উদাহরণ আছে। এই README থেকে YouTube posting নিশ্চিত করা যায় না।

## ৪. ইনস্টলেশনের প্রয়োজনীয়তা

README-তে উল্লেখিত আবশ্যিক উপাদান:

- Node.js 22 বা নতুন
- FFmpeg (সাম্প্রতিক সংস্করণ)
- `uv` (Python environment পরিচালনার জন্য)

সাধারণ setup প্রায় ২.৫ GB; Lite setup প্রায় ১ GB বলে README উল্লেখ করে। Lite setup-এ gallery/example video এবং নিজের footage/নিজের voice recording এডিটের কিছু সুবিধা বাদ থাকে।

সাধারণ setup নির্দেশ:

```text
setup https://github.com/blotato/contentskills
```

Lite setup নির্দেশ:

```text
setup lite https://github.com/blotato/contentskills
```

ইনস্টল হয়ে গেলে README অনুযায়ী web app সাধারণত `http://localhost:3000`-এ খোলা হয়।

## ৫. তোমার 5 Goal YouTube চ্যানেলের জন্য মূল্যায়ন

**যা কাজে লাগতে পারে**
- বাংলা Motivational Shorts-এর storyboard ও script planning
- vertical video structure, captions, transitions ও visual effects
- talking-head ফুটেজ এডিট এবং faceless ভিডিও তৈরি
- প্রতিটি scene আলাদাভাবে review করে পরিবর্তনের নোট দেওয়া
- এক সপ্তাহের পোস্ট/কনটেন্ট পরিকল্পনা

**যা এখনো নিশ্চিত নয়**
- YouTube-এ সরাসরি upload/publish support
- YouTube channel OAuth বা analytics integration
- বাংলা voice-এর উচ্চারণ/গুণমান তোমার প্রত্যাশামতো হবে কি না
- Termux/Android-এ নির্ভরযোগ্যভাবে install ও render হবে কি না

## ৬. Android Termux ও Hermes বিষয়ে সতর্কতা

তোমার বর্তমান কাজের পরিবেশ Android-এর Termux এবং Hermes। ContentSkills-এর README-তে Windows, macOS ও Linux-এর setup নির্দেশ আছে; Android/Termux-কে official supported platform হিসেবে স্পষ্টভাবে তালিকাভুক্ত করা হয়নি।

তাই Termux-এ সরাসরি full setup চালানোকে নিশ্চিতভাবে কাজ করবে বলা যাবে না। বিশেষ করে Node.js 22+, FFmpeg, `uv`, local browser/web app এবং rendering dependencies একসঙ্গে পরীক্ষা করতে হবে। প্রায় ১–২.৫ GB disk space-ও লাগতে পারে।

**প্রস্তাব:** প্রথমে Termux-এ read-only compatibility check করা; তারপর Lite setup-এর সম্ভাব্যতা দেখা। কোনো বিদ্যমান Goal AI project বা YouTube folder overwrite করা যাবে না।

## ৭. তোমার ভিডিও-সম্পাদনার নিয়মের সঙ্গে মিল

ContentSkills-এর approval workflow তোমার নিয়মের সঙ্গে ভালোভাবে মেলে: storyboard আগে review, তারপর তোমার হাতে approval, এরপর render। Guide-এ face-এর ওপর text না বসানো এবং app safe-zone মানার নির্দেশও আছে। তবে প্রতিটি ভিডিওতে তোমার নির্দিষ্ট নিয়ম—মুখ পুরো দৃশ্যমান, ভয়েস মিউজিকের চেয়ে জোরে, এবং final video approval ছাড়া publish নয়—আলাদাভাবে prompt/quality check-এ enforce করতে হবে।

## ৮. চূড়ান্ত সিদ্ধান্ত

ContentSkills তোমার ভিডিও workflow-এর জন্য সম্ভাবনাময়। তবে এখনই YouTube posting agent হিসেবে একে ধরে নেওয়া ঠিক হবে না। বর্তমান প্রমাণে ভিডিও তৈরি, editing, storyboard review এবং Instagram/TikTok posting-এর কথা পাওয়া যায়; YouTube direct posting প্রমাণিত নয়। Termux compatibility-ও অনিশ্চিত।

**নিরাপদ পরবর্তী ধাপ:** আলাদা `~/ContentSkills-Test/` ফোল্ডারে repository clone করে environment check করা; `goal-ai-mobile/` বা `YouTube/`-এর ফাইল পরিবর্তন না করা। আগে Lite setup-এর compatibility যাচাই করা, তারপর ছোট একটি test storyboard বানানো। কোনো ভিডিও render বা social post করার আগে তোমার review/approval বজায় থাকবে।

## ৯. সূত্র

- GitHub repository: https://github.com/blotato/contentskills
- README: https://github.com/blotato/contentskills/blob/main/README.md
- User guide: https://github.com/blotato/contentskills/blob/main/docs/GUIDE.md
- Screenshot supplied in this conversation: GitHub `contentskills` repository page.
