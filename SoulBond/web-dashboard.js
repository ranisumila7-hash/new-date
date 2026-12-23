/* global supabase, switchPage, openAuth, showAuthPanel */
(() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const translations = {
        discover: ['Discover', 'खोजें', 'دریافت'], support: ['Support', 'सहायता', 'مدد'],
        meaningful: ['Meaningful relationships', 'सार्थक रिश्ते', 'بامعنی رشتے'],
        heroTitle: ['Meet someone who feels like home.', 'किसी ऐसे से मिलें जो अपना सा लगे।', 'کسی ایسے سے ملیں جو اپنا سا لگے۔'],
        heroCopy: ['Less small talk. More conversations that stay with you. Find your kind of connection on SoulBond.', 'औपचारिक बातों से आगे बढ़ें। ऐसी बातचीत करें जो याद रह जाए। SoulBond पर अपना खास संबंध खोजें।', 'رسمی باتوں سے آگے بڑھیں۔ ایسی گفتگو کریں جو یاد رہ جائے۔ SoulBond پر اپنا خاص تعلق تلاش کریں۔'],
        homeAboutKicker: ['A little about SoulBond', 'SoulBond के बारे में', 'SoulBond کے بارے میں'],
        homeAboutTitle: ['Make space for a meaningful connection.', 'सार्थक संबंध के लिए जगह बनाएँ।', 'بامعنی تعلق کے لیے جگہ بنائیں۔'],
        homeAboutCopy: ['SoulBond is a dating app for adults looking to meet people and explore connections, from friendship to a serious relationship or marriage. Share your intentions and take things at your own pace.', 'SoulBond वयस्कों के लिए डेटिंग ऐप है, जहाँ दोस्ती से लेकर गंभीर रिश्ते या शादी तक के संबंध खोजे जा सकते हैं। अपने इरादे बताएँ और अपनी गति से आगे बढ़ें।', 'SoulBond بالغوں کے لیے ڈیٹنگ ایپ ہے جہاں دوستی سے لے کر سنجیدہ تعلق یا شادی تک کے رشتے تلاش کیے جا سکتے ہیں۔ اپنے ارادے بتائیں اور اپنی رفتار سے آگے بڑھیں۔'],
        homeHowKicker: ['How it works', 'यह कैसे काम करता है', 'یہ کیسے کام کرتا ہے'],
        homeHowTitle: ['A thoughtful way to meet.', 'मिलने का एक सोच-समझकर चुना तरीका।', 'ملنے کا ایک سوچا سمجھا طریقہ۔'],
        homeStepOneTitle: ['Create your profile', 'अपनी प्रोफ़ाइल बनाएँ', 'اپنا پروفائل بنائیں'],
        homeStepOneCopy: ['Add a photo, a little about yourself, and your preferences.', 'अपनी फ़ोटो, अपने बारे में जानकारी और प्राथमिकताएँ जोड़ें।', 'اپنی تصویر، اپنے بارے میں معلومات اور ترجیحات شامل کریں۔'],
        homeStepTwoTitle: ['Discover people', 'लोगों को खोजें', 'لوگوں کو تلاش کریں'],
        homeStepTwoCopy: ['Browse profiles and choose who you would like to know better.', 'प्रोफ़ाइल देखें और चुनें कि आप किसे और जानना चाहेंगे।', 'پروفائل دیکھیں اور منتخب کریں کہ آپ کس کو بہتر جاننا چاہتے ہیں۔'],
        homeStepThreeTitle: ['Start a conversation', 'बातचीत शुरू करें', 'گفتگو شروع کریں'],
        homeStepThreeCopy: ['When you both like each other, you can chat in the app.', 'जब आप दोनों एक-दूसरे को पसंद करते हैं, तो ऐप में चैट कर सकते हैं।', 'جب آپ دونوں ایک دوسرے کو پسند کرتے ہیں تو ایپ میں بات کر سکتے ہیں۔'],
        homeCareKicker: ['Connect with care', 'सावधानी से जुड़ें', 'احتیاط سے تعلق بنائیں'],
        homeCareTitle: ['Your choices matter.', 'आपकी पसंद मायने रखती है।', 'آپ کے فیصلے اہم ہیں۔'],
        homeCareCopy: ['Take your time, protect personal information, and meet in public when you feel ready. You can block or report a match in the app; reports are available for administrator review.', 'समय लें, निजी जानकारी सुरक्षित रखें और तैयार होने पर सार्वजनिक जगह पर मिलें। ऐप में मैच को ब्लॉक या रिपोर्ट कर सकते हैं; रिपोर्ट व्यवस्थापक की समीक्षा के लिए उपलब्ध होती है।', 'وقت لیں، ذاتی معلومات محفوظ رکھیں اور تیار ہونے پر عوامی جگہ ملیں۔ ایپ میں کسی میچ کو بلاک یا رپورٹ کر سکتے ہیں؛ رپورٹس منتظم کے جائزے کے لیے دستیاب ہوتی ہیں۔'],
        homePrivacyTitle: ['Privacy and your profile', 'गोपनीयता और आपकी प्रोफ़ाइल', 'رازداری اور آپ کا پروفائل'],
        homePrivacyCopy: ['Your profile is shown to eligible members. Location sharing is optional; if enabled, your approximate area may be inferred. You can request account deletion from your profile.', 'आपकी प्रोफ़ाइल योग्य सदस्यों को दिखाई जाती है। स्थान साझा करना वैकल्पिक है; इसे चालू करने पर आपके अनुमानित क्षेत्र का पता चल सकता है। प्रोफ़ाइल से खाता हटाने का अनुरोध कर सकते हैं।', 'آپ کا پروفائل اہل اراکین کو دکھایا جاتا ہے۔ مقام شیئر کرنا اختیاری ہے؛ اسے فعال کرنے پر آپ کے عمومی علاقے کا اندازہ لگایا جا سکتا ہے۔ پروفائل سے اکاؤنٹ حذف کرنے کی درخواست کر سکتے ہیں۔'],
        homePrivacyLink: ['Read privacy information', 'गोपनीयता की जानकारी पढ़ें', 'رازداری کی معلومات پڑھیں'],
        homeFaqKicker: ['Good to know', 'जानकारी', 'مفید معلومات'],
        homeFaqTitle: ['Frequently asked questions', 'अक्सर पूछे जाने वाले प्रश्न', 'اکثر پوچھے جانے والے سوالات'],
        homeFaqOneQ: ['Who can use SoulBond?', 'SoulBond का उपयोग कौन कर सकता है?', 'SoulBond کون استعمال کر سکتا ہے؟'],
        homeFaqOneA: ['SoulBond is for adults aged 18 and over. You can share what kind of connection you are looking for in your profile.', 'SoulBond 18 वर्ष और उससे अधिक उम्र के वयस्कों के लिए है। प्रोफ़ाइल में बता सकते हैं कि आप किस तरह का रिश्ता चाहते हैं।', 'SoulBond اٹھارہ سال اور اس سے زیادہ عمر کے بالغوں کے لیے ہے۔ پروفائل میں بتا سکتے ہیں کہ آپ کس قسم کا تعلق چاہتے ہیں۔'],
        homeFaqTwoQ: ['When can I message someone?', 'मैं किसी को संदेश कब भेज सकता हूँ?', 'میں کسی کو پیغام کب بھیج سکتا ہوں؟'],
        homeFaqTwoA: ['A match is created when both members like each other. You can then chat with that match.', 'जब दोनों सदस्य एक-दूसरे को पसंद करते हैं तो मैच बनता है। फिर आप उस मैच से चैट कर सकते हैं।', 'جب دونوں اراکین ایک دوسرے کو پسند کرتے ہیں تو میچ بنتا ہے۔ پھر آپ اس میچ سے بات کر سکتے ہیں۔'],
        homeFaqThreeQ: ['What does verification mean?', 'सत्यापन का क्या मतलब है?', 'تصدیق کا کیا مطلب ہے؟'],
        homeFaqThreeA: ['A verification request is reviewed by an administrator. A request does not automatically verify a profile.', 'सत्यापन अनुरोध की समीक्षा व्यवस्थापक करता है। अनुरोध से प्रोफ़ाइल अपने आप सत्यापित नहीं होती।', 'تصدیق کی درخواست کا جائزہ منتظم لیتا ہے۔ درخواست سے پروفائل خود بخود تصدیق نہیں ہوتا۔'],
        homeFaqFourQ: ['How do I get help?', 'मुझे मदद कैसे मिलेगी?', 'مجھے مدد کیسے ملے گی؟'],
        homeFaqFourA: ['You can reach our support team anytime through the Support form or by emailing support@soulbond.app. We respond within 24 hours.', 'आप सहायता फ़ॉर्म के माध्यम से या support@soulbond.app पर ईमेल करके कभी भी हमारी सहायता टीम से संपर्क कर सकते हैं।', 'آپ سپورٹ فارم کے ذریعے یا support@soulbond.app پر ای میل کر کے کسی بھی وقت ہماری سپورٹ ٹیم سے رابطہ کر سکتے ہیں۔'],
        homePolicyTitle: ['Policies and contact', 'नीतियाँ और संपर्क', 'پالیسیاں اور رابطہ'],
        homeTermsTitle: ['Terms of service', 'सेवा की शर्तें', 'سروس کی شرائط'],
        homeTermsCopy: ['Users must be 18 years or older, provide accurate profile details, and maintain respectful conduct. Harassment, fake profiles, or spam will result in immediate account suspension.', 'उपयोगकर्ताओं की आयु 18 वर्ष या उससे अधिक होनी चाहिए और उन्हें सम्मानजनक व्यवहार बनाए रखना होगा। नकली प्रोफ़ाइल या दुर्व्यवहार पर खाता बंद कर दिया जाएगा।', 'صارفین کی عمر 18 سال یا اس سے زیادہ ہونی چاہیے اور احترام کا رویہ برقرار رکھنا لازمی ہے۔ جعلی پروفائل یا بدسلوکی پر اکاؤنٹ معطل کر دیا جائے گا۔'],
        homePrivacyPolicyTitle: ['Privacy policy', 'गोपनीयता नीति', 'رازداری کی پالیسی'],
        homePrivacyPolicyCopy: ['We protect your personal data and photos with strict encryption. Your information is never sold to third parties, and you can request full data deletion anytime from your profile settings.', 'हम आपके व्यक्तिगत डेटा और फ़ोटो को सुरक्षित रखते हैं। आपकी जानकारी किसी तीसरे पक्ष को नहीं बेची जाती और आप कभी भी अपना खाता हटा सकते हैं।', 'ہم آپ کے ذاتی ڈیٹا اور تصاویر کو مکمل محفوظ رکھتے ہیں۔ آپ کی معلومات کسی تیسرے فریق کو فروخت نہیں کی جاتیں۔'],
        homeContactTitle: ['Contact', 'संपर्क', 'رابطہ'],
        homeContactCopy: ['Need help with your account, verification, or safety? Submit your request below or email us at support@soulbond.app.', 'खाते या सत्यापन में मदद चाहिए? नीचे अपना संदेश भेजें या support@soulbond.app पर ईमेल करें।', 'اکاؤنٹ یا تصدیق میں مدد چاہیے؟ نیچے اپنا پیغام بھیجیں یا support@soulbond.app پر ای میل کریں۔'],
        examplePreview: ['A little preview', 'एक छोटी झलक', 'ایک چھوٹی سی جھلک'],
        heroCardTitle: ['A good story starts here.', 'एक अच्छी कहानी यहाँ शुरू होती है।', 'ایک خوبصورت کہانی یہاں شروع ہوتی ہے۔'],
        heroCardCopy: ['Make room for something real.', 'कुछ सच्चा होने की जगह बनाएँ।', 'کسی سچی شروعات کو جگہ دیں۔'],
        heroNoteTitle: ['A new connection', 'एक नया रिश्ता', 'ایک نیا تعلق'],
        heroNoteCopy: ['Someone worth getting to know', 'कोई जिसे जानना खास हो', 'کوئی جسے جاننا خاص ہو'],
        heroNoteSecond: ['Your kind of connection', 'आपके जैसा रिश्ता', 'آپ کی پسند کا تعلق'],
        valueOne: ['Be yourself', 'जैसे हैं वैसे रहें', 'جیسے ہیں ویسے رہیں'],
        valueOneCopy: ['Show up as you are.', 'अपनी असली पहचान दिखाएँ।', 'اپنی اصل پہچان دکھائیں۔'],
        valueTwo: ['Connect with care', 'अपनेपन से जुड़ें', 'خلوص سے جڑیں'],
        valueTwoCopy: ['Make space for real conversation.', 'सच्ची बातचीत के लिए जगह बनाएँ।', 'سچی گفتگو کے لیے جگہ بنائیں۔'],
        createAccount: ['Create account', 'खाता बनाएँ', 'اکاؤنٹ بنائیں'], needHelp: ['Need help?', 'मदद चाहिए?', 'مدد چاہیے؟'],
        connections: ['✓ Meaningful connections', '✓ सार्थक संबंध', '✓ بامعنی تعلقات'], intentions: ['♥ Serious intentions', '♥ गंभीर इरादे', '♥ سنجیدہ ارادے'],
        why: ['Why SoulBond', 'SoulBond क्यों', 'SoulBond کیوں'],
        storyTitle: ['More than a match. A reason to stay.', 'सिर्फ मेल नहीं, साथ निभाने की वजह।', 'صرف ایک میچ نہیں، ساتھ نبھانے کی وجہ۔'],
        storyOne: ['Someone who listens and shares your laughter can make difficult days easier. Small acts of kindness can begin a beautiful story.', 'कोई सुनने और हँसी बाँटने वाला मुश्किल दिन आसान बना सकता है। छोटी मेहरबानियों से सुंदर कहानी शुरू होती है।', 'سننے اور خوشی بانٹنے والا شخص مشکل دن آسان بنا سکتا ہے۔ چھوٹی مہربانیاں خوبصورت کہانی شروع کرتی ہیں۔'],
        storyTwo: ['Respect, trust, and shared dreams give both people room to grow and support one another.', 'सम्मान, भरोसा और साझा सपने दोनों को आगे बढ़ने और एक-दूसरे का साथ देने का अवसर देते हैं।', 'احترام، اعتماد اور مشترکہ خواب دونوں کو بڑھنے اور ایک دوسرے کا ساتھ دینے کا موقع دیتے ہیں۔'],
        startStory: ['Start your story', 'अपनी कहानी शुरू करें', 'اپنی کہانی شروع کریں'],
        startReal: ['Start something real', 'सच्ची शुरुआत करें', 'ایک سچی شروعات کریں'],
        partner: ['Your life partner may be closer than you think.', 'आपका जीवनसाथी आपके सोचने से करीब हो सकता है।', 'آپ کا شریکِ حیات آپ کی سوچ سے قریب ہو سکتا ہے۔'],
        partnerCopy: ['Create a profile and discover meaningful connections.', 'प्रोफ़ाइल बनाएँ और सार्थक संबंध खोजें।', 'پروفائل بنائیں اور بامعنی تعلقات تلاش کریں۔'],
        featureOne: ['✓ Meaningful matches', '✓ सार्थक मेल', '✓ بامعنی میچ'], featureTwo: ['✓ Conversations with your matches', '✓ अपने मैचों से बातचीत', '✓ اپنے میچز سے گفتگو'], featureThree: ['✓ Built for serious relationships', '✓ गंभीर रिश्तों के लिए', '✓ سنجیدہ رشتوں کے لیے'],
        welcome: ['Welcome to SoulBond', 'SoulBond में आपका स्वागत है', 'SoulBond میں خوش آمدید'], authSubtitle: ['Sign in or create a new account.', 'साइन इन करें या नया खाता बनाएँ।', 'سائن ان کریں یا نیا اکاؤنٹ بنائیں۔'],
        signIn: ['Sign in', 'साइन इन', 'سائن ان'], email: ['Email address', 'ईमेल पता', 'ای میل پتہ'], password: ['Password', 'पासवर्ड', 'پاس ورڈ'],
        close: ['Close', 'बंद करें', 'بند کریں'],
        previewProfile: ['View profile', 'प्रोफ़ाइल देखें', 'پروفائل دیکھیں'],
        nearbyTitle: ['Nearby discovery', 'आस-पास खोजें', 'آس پاس تلاش کریں'],
        locationHelp: ['Optional: choose your country and share your location, rounded to 0.1 degrees before upload and stored until removed. Other members may infer your general area. Nearby profiles appear first, then your country, then the world. Matches still require mutual likes.', 'वैकल्पिक: अपना देश चुनें और स्थान साझा करें। अपलोड से पहले इसे 0.1 डिग्री तक गोल किया जाता है और हटाने तक रखा जाता है। दूसरे सदस्य आपके सामान्य क्षेत्र का अनुमान लगा सकते हैं। पहले आस-पास, फिर अपने देश और फिर दुनिया के प्रोफ़ाइल दिखेंगे। मैच के लिए आपसी पसंद ज़रूरी है।', 'اختیاری: اپنا ملک منتخب کریں اور مقام شیئر کریں۔ اپ لوڈ سے پہلے اسے 0.1 درجے تک گول کیا جاتا ہے اور ہٹانے تک محفوظ رکھا جاتا ہے۔ دوسرے اراکین آپ کے عمومی علاقے کا اندازہ لگا سکتے ہیں۔ پہلے قریبی، پھر اپنے ملک اور پھر دنیا کے پروفائل نظر آئیں گے۔ میچ کے لیے باہمی پسند ضروری ہے۔'],
        country: ['Country', 'देश', 'ملک'], selectCountry: ['Select your country', 'अपना देश चुनें', 'اپنا ملک منتخب کریں'],
        enableNearby: ['Enable nearby discovery', 'आस-पास की खोज चालू करें', 'قریبی تلاش فعال کریں'], removeLocation: ['Remove location & use global', 'स्थान हटाएँ और वैश्विक खोज करें', 'مقام ہٹائیں اور عالمی تلاش استعمال کریں'],
        chooseCountry: ['Choose your country first.', 'पहले अपना देश चुनें।', 'پہلے اپنا ملک منتخب کریں۔'],
        nearbyOn: ['Nearby discovery is enabled for your account.', 'आपके खाते के लिए आस-पास की खोज चालू है।', 'آپ کے اکاؤنٹ کے لیے قریبی تلاش فعال ہے۔'],
        nearbyOff: ['Location removed. Global discovery is active.', 'स्थान हटा दिया गया। वैश्विक खोज चालू है।', 'مقام ہٹا دیا گیا۔ عالمی تلاش فعال ہے۔'],
        geoUnavailable: ['Location is unavailable. Use HTTPS or localhost and enable location permissions.', 'स्थान उपलब्ध नहीं है। HTTPS या localhost का उपयोग करें और स्थान की अनुमति दें।', 'مقام دستیاب نہیں۔ HTTPS یا localhost استعمال کریں اور مقام کی اجازت دیں۔'],
        geoDenied: ['Could not get your location. Check your browser permissions and try again.', 'स्थान प्राप्त नहीं हो सका। ब्राउज़र की अनुमतियाँ जाँचकर फिर कोशिश करें।', 'مقام حاصل نہیں ہو سکا۔ براؤزر کی اجازتیں چیک کریں اور دوبارہ کوشش کریں۔'],
        aboutDistance: ['Approximately {distance} km away', 'लगभग {distance} किमी दूर', 'تقریباً {distance} کلومیٹر دور'],
        enterPassword: ['Enter your password', 'अपना पासवर्ड दर्ज करें', 'اپنا پاس ورڈ درج کریں'], forgot: ['Forgot password?', 'पासवर्ड भूल गए?', 'پاس ورڈ بھول گئے؟'],
        fullName: ['Full name', 'पूरा नाम', 'پورا نام'], enterName: ['Enter your name', 'अपना नाम दर्ज करें', 'اپنا نام درج کریں'],
        mobile: ['Mobile number (Optional)', 'मोबाइल नंबर (वैकल्पिक)', 'موبائل نمبر (اختیاری)'], code: ['Code', 'कोड', 'کوڈ'], otherCode: ['Other code', 'अन्य कोड', 'دیگر کوڈ'], mobilePlaceholder: ['Enter phone number', 'फ़ोन नंबर दर्ज करें', 'فون نمبر درج کریں'],
        createPassword: ['Create password', 'पासवर्ड बनाएँ', 'پاس ورڈ بنائیں'], passwordLength: ['At least 8 characters', 'कम से कम 8 अक्षर', 'کم از کم 8 حروف'],
        registeredEmail: ['Registered email address', 'पंजीकृत ईमेल पता', 'رجسٹرڈ ای میل پتہ'], sendReset: ['Send reset link', 'रीसेट लिंक भेजें', 'ری سیٹ لنک بھیجیں'], backSignIn: ['Back to sign in', 'साइन इन पर वापस', 'سائن ان پر واپس'],
        newPassword: ['New password', 'नया पासवर्ड', 'نیا پاس ورڈ'], updatePassword: ['Update password', 'पासवर्ड बदलें', 'پاس ورڈ تبدیل کریں'],
        profileKicker: ['YOUR SOULBOND PROFILE', 'आपकी SOULBOND प्रोफ़ाइल', 'آپ کا SOULBOND پروفائل'], setupTitle: ['Let your story begin.', 'अपनी कहानी शुरू करें।', 'اپنی کہانی شروع کریں۔'],
        editTitle: ['Edit your profile.', 'अपनी प्रोफ़ाइल बदलें।', 'اپنا پروفائل تبدیل کریں۔'], setupCopy: ['Tell us a little about yourself.', 'अपने बारे में कुछ बताएँ।', 'اپنے بارے میں کچھ بتائیں۔'],
        profilePhoto: ['Profile photo', 'प्रोफ़ाइल फ़ोटो', 'پروفائل تصویر'], photoHelp: ['JPEG, PNG or WebP up to 5 MB; compressed before upload.', 'JPEG, PNG या WebP, 5 MB तक; अपलोड से पहले संपीड़ित होगा।', 'JPEG، PNG یا WebP، زیادہ سے زیادہ 5 MB؛ اپ لوڈ سے پہلے سکیڑ دیا جائے گا۔'],
        age: ['Age', 'उम्र', 'عمر'], gender: ['Gender', 'लिंग', 'جنس'], interested: ['Interested in', 'किसमें रुचि है', 'کس میں دلچسپی ہے'],
        select: ['Select', 'चुनें', 'منتخب کریں'], man: ['Man', 'पुरुष', 'مرد'], woman: ['Woman', 'महिला', 'عورت'], nonbinary: ['Non-binary', 'नॉन-बाइनरी', 'نان بائنری'], everyone: ['Everyone', 'सभी', 'سب'],
        aboutYou: ['A little about you', 'अपने बारे में', 'اپنے بارے میں'], bioPlaceholder: ['Share what makes you, you...', 'अपने बारे में कुछ लिखें...', 'اپنے بارے میں کچھ لکھیں...'],
        saveContinue: ['Save & continue', 'सहेजें और आगे बढ़ें', 'محفوظ کریں اور آگے بڑھیں'], cancel: ['Cancel', 'रद्द करें', 'منسوخ کریں'],
        discoverKicker: ['A LITTLE CLOSER TO LOVE', 'प्यार के थोड़ा और करीब', 'محبت کے کچھ اور قریب'], discoverCopy: ['Meet someone who shares your intentions.', 'अपने जैसे इरादों वाले किसी व्यक्ति से मिलें।', 'اپنے جیسے ارادے رکھنے والے کسی شخص سے ملیں۔'],
        minAge: ['Minimum age', 'न्यूनतम उम्र', 'کم از کم عمر'], maxAge: ['Maximum age', 'अधिकतम उम्र', 'زیادہ سے زیادہ عمر'], applyFilter: ['Apply filter', 'फ़िल्टर लगाएँ', 'فلٹر لگائیں'],
        filterTitle: ['Discovery filters', 'खोज फ़िल्टर', 'تلاش کے فلٹر'], ageRange: ['Age range', 'उम्र सीमा', 'عمر کی حد'],
        maxDistance: ['Max distance', 'अधिकतम दूरी', 'زیادہ سے زیادہ فاصلہ'],
        reset: ['Reset', 'रीसेट', 'ری سیٹ'], showMe: ['Show me', 'मुझे दिखाएँ', 'مجھے دکھائیں'], women: ['Women', 'महिलाएँ', 'خواتین'], men: ['Men', 'पुरुष', 'مرد'],
        genderHelp: ['Your profile preferences still apply.', 'आपकी प्रोफ़ाइल प्राथमिकताएँ भी लागू होंगी।', 'آپ کی پروفائل ترجیحات بھی لاگو ہوں گی۔'],
        lookingFor: ['Looking for', 'किस तरह का रिश्ता', 'کس قسم کا رشتہ'], notSpecified: ['Not specified', 'नहीं बताया', 'نہیں بتایا'],
        any: ['Any', 'कोई भी', 'کوئی بھی'], seriousRelationship: ['Serious relationship', 'गंभीर रिश्ता', 'سنجیدہ رشتہ'], marriage: ['Marriage', 'शादी', 'شادی'], casual: ['Casual', 'सामान्य', 'غیر سنجیدہ'], friends: ['Friends', 'दोस्ती', 'دوستی'],
        vibes: ['Interests / vibes', 'रुचियाँ', 'دلچسپیاں'], yourVibes: ['Your interests', 'आपकी रुचियाँ', 'آپ کی دلچسپیاں'],
        travel: ['Travel', 'यात्रा', 'سفر'], coffee: ['Coffee', 'कॉफ़ी', 'کافی'], fitness: ['Fitness', 'फिटनेस', 'فٹنس'], music: ['Music', 'संगीत', 'موسیقی'], movies: ['Movies', 'फ़िल्में', 'فلمیں'], foodie: ['Foodie', 'खाना', 'کھانا'], art: ['Art', 'कला', 'فن'], gaming: ['Gaming', 'गेमिंग', 'گیمنگ'],
        vibesHelp: ['Profiles matching at least one selected interest.', 'चुनी गई कम से कम एक रुचि से मेल खाने वाली प्रोफ़ाइल।', 'کم از کم ایک منتخب دلچسپی سے ملنے والے پروفائل۔'],
        verifiedOnly: ['Verified profiles only (✓)', 'केवल सत्यापित प्रोफ़ाइल (✓)', 'صرف تصدیق شدہ پروفائل (✓)'],
        activeOnly: ['Active recently', 'हाल ही में सक्रिय', 'حال ہی میں فعال'], activeHelp: ['Active in the last 7 days.', 'पिछले 7 दिनों में सक्रिय।', 'گزشتہ 7 دنوں میں فعال۔'],
        relaxFilters: ['Relax filters', 'फ़िल्टर कम करें', 'فلٹر کم کریں'],
        distancePriority: ['Profiles within this approximate distance appear first, followed by your country and the world.', 'इस अनुमानित दूरी के प्रोफ़ाइल पहले दिखेंगे, फिर आपके देश और दुनिया के।', 'اس اندازاً فاصلے کے پروفائل پہلے، پھر آپ کے ملک اور دنیا کے پروفائل نظر آئیں گے۔'],
        distanceDisabled: ['Enable nearby discovery in Profile to prioritize by distance.', 'दूरी के अनुसार प्राथमिकता देने के लिए प्रोफ़ाइल में आस-पास की खोज चालू करें।', 'فاصلے کی بنیاد پر ترجیح کے لیے پروفائل میں قریبی تلاش فعال کریں۔'],
        distanceInvalid: ['Choose a distance from 10 to 500 km.', '10 से 500 किमी के बीच दूरी चुनें।', '10 سے 500 کلومیٹر کے درمیان فاصلہ منتخب کریں۔'],
        seenNearby: ["You've seen everyone nearby", 'आपने आस-पास सभी को देख लिया', 'آپ آس پاس سب کو دیکھ چکے ہیں'],
        noSearchProfiles: ['No more profiles in your search', 'आपकी खोज में और प्रोफ़ाइल नहीं हैं', 'آپ کی تلاش میں مزید پروفائل نہیں ہیں'],
        expandSearchCopy: ['Adjust your preferences or check back later.', 'अपनी प्राथमिकताएँ बदलें या बाद में देखें।', 'اپنی ترجیحات تبدیل کریں یا بعد میں دیکھیں۔'],
        expandSearch: ['Refresh / Expand Search', 'रीफ़्रेश करें / खोज बढ़ाएँ', 'ریفریش کریں / تلاش بڑھائیں'],
        chatKicker: ['MEANINGFUL CONVERSATIONS', 'सार्थक बातचीत', 'بامعنی گفتگو'], matches: ['Matches & chat', 'मैच और चैट', 'میچز اور چیٹ'], matchesCopy: ['Your mutual connections live here.', 'आपके आपसी मैच यहाँ हैं।', 'آپ کے باہمی میچز یہاں ہیں۔'],
        yourConnections: ['Your connections', 'आपके संबंध', 'آپ کے تعلقات'], conversations: ['Conversations', 'बातचीत', 'گفتگو'], yourMatch: ['Your match', 'आपका मैच', 'آپ کا میچ'],
        backMatches: ['← Back to matches', '← मैच पर वापस', '← میچز پر واپس'], block: ['Block user', 'उपयोगकर्ता को ब्लॉक करें', 'صارف کو بلاک کریں'], report: ['Report user', 'उपयोगकर्ता की रिपोर्ट करें', 'صارف کی رپورٹ کریں'],
        messagePlaceholder: ['Write a message...', 'संदेश लिखें...', 'پیغام لکھیں...'], send: ['Send', 'भेजें', 'بھیجیں'], likesKicker: ['A LITTLE SPARK', 'एक छोटी सी चिंगारी', 'ایک چھوٹی سی چنگاری'],
        likes: ['Likes', 'पसंद', 'پسند'], likesCopy: ['People who would like to get to know you.', 'वे लोग जो आपको जानना चाहते हैं।', 'وہ لوگ جو آپ کو جاننا چاہتے ہیں۔'],
        yourStory: ['YOUR STORY', 'आपकी कहानी', 'آپ کی کہانی'], myProfile: ['My profile', 'मेरी प्रोफ़ाइल', 'میرا پروفائل'], profileCopy: ['Your details and discovery preferences.', 'आपकी जानकारी और खोज प्राथमिकताएँ।', 'آپ کی معلومات اور تلاش کی ترجیحات۔'],
        language: ['Language', 'भाषा', 'زبان'], editProfile: ['Edit profile & preferences', 'प्रोफ़ाइल और प्राथमिकताएँ बदलें', 'پروفائل اور ترجیحات تبدیل کریں'], logout: ['Log out', 'लॉग आउट', 'لاگ آؤٹ'], profile: ['Profile', 'प्रोफ़ाइल', 'پروفائل'],
        accountSecurity: ['Account security', 'खाता सुरक्षा', 'اکاؤنٹ کی حفاظت'],
        confirmPassword: ['Confirm new password', 'नए पासवर्ड की पुष्टि करें', 'نئے پاس ورڈ کی تصدیق کریں'],
        passwordsMismatch: ['Passwords do not match.', 'पासवर्ड मेल नहीं खाते।', 'پاس ورڈ ایک جیسے نہیں ہیں۔'],
        passwordChanged: ['Password updated.', 'पासवर्ड बदल दिया गया।', 'پاس ورڈ تبدیل ہو گیا۔'],
        verification: ['Verification', 'सत्यापन', 'تصدیق'],
        verificationHelp: ['Request verification for an administrator to review. A request does not automatically verify your profile.', 'व्यवस्थापक से सत्यापन की समीक्षा का अनुरोध करें। अनुरोध से प्रोफ़ाइल स्वतः सत्यापित नहीं होती।', 'منتظم سے تصدیق کے جائزے کی درخواست کریں۔ درخواست سے پروفائل خودکار طور پر تصدیق نہیں ہوتا۔'],
        getVerified: ['Get verified', 'सत्यापन का अनुरोध करें', 'تصدیق کی درخواست دیں'],
        accountManagement: ['Account management', 'खाता प्रबंधन', 'اکاؤنٹ کا انتظام'],
        deleteAccount: ['Delete account', 'खाता हटाएँ', 'اکاؤنٹ حذف کریں'],
        deletionHelp: ['Request account deletion. An administrator must review and complete it; your account remains active until then.', 'खाता हटाने का अनुरोध करें। व्यवस्थापक की समीक्षा और कार्रवाई तक खाता सक्रिय रहेगा।', 'اکاؤنٹ حذف کرنے کی درخواست دیں۔ منتظم کے جائزے اور کارروائی تک اکاؤنٹ فعال رہے گا۔'],
        deletionConfirm: ['Send an account deletion request? An administrator must complete it, and your account remains active until then.', 'खाता हटाने का अनुरोध भेजें? व्यवस्थापक की कार्रवाई तक खाता सक्रिय रहेगा।', 'اکاؤنٹ حذف کرنے کی درخواست بھیجیں؟ منتظم کی کارروائی تک اکاؤنٹ فعال رہے گا۔'],
        sendDeletionRequest: ['Send deletion request', 'हटाने का अनुरोध भेजें', 'حذف کی درخواست بھیجیں'],
        requestSent: ['Request sent for administrator review.', 'अनुरोध व्यवस्थापक की समीक्षा के लिए भेज दिया गया।', 'درخواست منتظم کے جائزے کے لیے بھیج دی گئی۔'],
        requestPending: ['A request is already awaiting review.', 'एक अनुरोध पहले से समीक्षा की प्रतीक्षा में है।', 'ایک درخواست پہلے ہی جائزے کی منتظر ہے۔'],
        reportReason: ['Reason for report', 'रिपोर्ट का कारण', 'رپورٹ کی وجہ'], reportPlaceholder: ['Describe your concern', 'अपनी चिंता बताएँ', 'اپنی تشویش بیان کریں'],
        care: ['SoulBond Care', 'SoulBond सहायता', 'SoulBond مدد'], listen: ['We are here to listen.', 'हम सुनने के लिए यहाँ हैं।', 'ہم سننے کے لیے حاضر ہیں۔'],
        supportDemo: ['Fill out the form below to submit a ticket to the SoulBond Care team. For urgent safety concerns, email support@soulbond.app.', 'सहायता टीम को अपना संदेश भेजने के लिए नीचे दिया गया फ़ॉर्म भरें या support@soulbond.app पर संपर्क करें।', 'سپورٹ ٹیم کو پیغام بھیجنے کے لیے نیچے دیا گیا فارم پُر کریں یا support@soulbond.app پر رابطہ کریں۔'],
        supportRequired: ['Please complete every support field.', 'कृपया सहायता के सभी फ़ील्ड भरें।', 'براہ کرم سپورٹ کے تمام خانے پُر کریں۔'],
        supportSaved: ['Saved in this browser only. It was not sent to a support team.', 'केवल इस ब्राउज़र में सहेजा गया। यह सहायता टीम को नहीं भेजा गया।', 'صرف اس براؤزر میں محفوظ ہوا۔ یہ سپورٹ ٹیم کو نہیں بھیجا گیا۔'],
        contactSupport: ['Contact support', 'सहायता से संपर्क', 'سپورٹ سے رابطہ'], yourName: ['Your name', 'आपका नाम', 'آپ کا نام'], contact: ['Email or mobile number', 'ईमेल या मोबाइल नंबर', 'ای میل یا موبائل نمبر'],
        contactPlaceholder: ['How can we reach you?', 'हम आपसे कैसे संपर्क करें?', 'ہم آپ سے کیسے رابطہ کریں؟'], helpWith: ['What do you need help with?', 'आपको किसमें मदद चाहिए?', 'آپ کو کس چیز میں مدد چاہیے؟'],
        accountIssue: ['Account issue', 'खाते की समस्या', 'اکاؤنٹ کا مسئلہ'], profileIssue: ['Profile or verification', 'प्रोफ़ाइल या सत्यापन', 'پروفائل یا تصدیق'], safetyIssue: ['Safety concern', 'सुरक्षा संबंधी चिंता', 'حفاظتی تشویش'], technicalIssue: ['Technical issue', 'तकनीकी समस्या', 'تکنیکی مسئلہ'],
        message: ['Message', 'संदेश', 'پیغام'], describe: ['Describe what happened...', 'बताएँ क्या हुआ...', 'بتائیں کیا ہوا...'], saveDemo: ['Send Message', 'डेमो संदेश सहेजें', 'ڈیمو پیغام محفوظ کریں'],
        finding: ['Finding profiles...', 'प्रोफ़ाइल खोज रहे हैं...', 'پروفائل تلاش کیے جا رہے ہیں...'], noProfiles: ['No more profiles right now. Check back later.', 'अभी कोई और प्रोफ़ाइल नहीं है। बाद में देखें।', 'ابھی مزید پروفائلز نہیں ہیں۔ بعد میں دیکھیں۔'],
        discoverySetup: ['Discovery setup is incomplete. Ask the administrator to apply the web discovery SQL migrations.', 'खोज सेटअप अधूरा है। व्यवस्थापक से वेब खोज SQL माइग्रेशन लागू करने को कहें।', 'دریافت کی ترتیب نامکمل ہے۔ منتظم سے ویب دریافت کی SQL مائیگریشنز لاگو کرنے کو کہیں۔'],
        discoveryTimeout: ['Loading profiles timed out. Please try again.', 'प्रोफ़ाइल लोड करने का समय समाप्त हुआ। फिर कोशिश करें।', 'پروفائل لوڈ کرنے کا وقت ختم ہو گیا۔ دوبارہ کوشش کریں۔'],
        retry: ['Try again', 'फिर कोशिश करें', 'دوبارہ کوشش کریں'],
        pass: ['✕ Pass', '✕ छोड़ें', '✕ چھوڑیں'], like: ['♥ Like', '♥ पसंद', '♥ پسند'], chat: ['Chat', 'चैट', 'چیٹ'], likeBack: ['Like back', 'वापस पसंद करें', 'واپس پسند کریں'],
        loadingMatches: ['Loading matches...', 'मैच लोड हो रहे हैं...', 'میچز لوڈ ہو رہے ہیں...'], noMatches: ['No matches yet. Mutual likes appear here.', 'अभी कोई मैच नहीं है। आपसी पसंद यहाँ दिखेगी।', 'ابھی کوئی میچ نہیں۔ باہمی پسند یہاں نظر آئے گی۔'],
        loadingLikes: ['Loading likes...', 'पसंद लोड हो रही हैं...', 'پسند لوڈ ہو رہی ہیں...'], noLikes: ['No likes yet. New connections will appear here.', 'अभी कोई पसंद नहीं है। नए संबंध यहाँ दिखेंगे।', 'ابھی کوئی پسند نہیں۔ نئے تعلقات یہاں نظر آئیں گے۔'],
        blockCopy: ['Blocking prevents you both from seeing each other or exchanging messages.', 'ब्लॉक करने पर आप दोनों एक-दूसरे को नहीं देख पाएँगे या संदेश नहीं भेज पाएँगे।', 'بلاک کرنے سے آپ دونوں ایک دوسرے کو دیکھ یا پیغام نہیں بھیج سکیں گے۔'],
        reportCopy: ['Tell us what happened. Reports are available for administrator review.', 'बताएँ क्या हुआ। रिपोर्ट व्यवस्थापक की समीक्षा के लिए उपलब्ध होगी।', 'بتائیں کیا ہوا۔ رپورٹ منتظم کے جائزے کے لیے دستیاب ہوگی۔'],
        blocked: ['User blocked.', 'उपयोगकर्ता ब्लॉक कर दिया गया।', 'صارف بلاک کر دیا گیا۔'], reported: ['Report submitted.', 'रिपोर्ट भेज दी गई।', 'رپورٹ جمع کر دی گئی۔'], reasonRequired: ['Please describe your concern.', 'कृपया अपनी चिंता बताएँ।', 'براہ کرم اپنی تشویش بیان کریں۔'],
        ageError: ['Choose an age range from 18 to 80 with minimum no greater than maximum.', '18 से 80 के बीच सही उम्र सीमा चुनें।', '18 سے 80 کے درمیان درست عمر کی حد منتخب کریں۔'],
        rewind: ['Rewind', 'वापस जाएँ', 'واپس جائیں'], superLike: ['Super Like', 'सुपर लाइक', 'سپر لائک'], comingSoon: ['Not available yet', 'अभी उपलब्ध नहीं है', 'ابھی دستیاب نہیں'],
        passLabel: ['Pass', 'छोड़ें', 'چھوڑیں'], likeLabel: ['Like', 'पसंद', 'پسند'],
        darkTheme: ['Switch to dark theme', 'डार्क थीम चुनें', 'ڈارک تھیم منتخب کریں'], lightTheme: ['Switch to light theme', 'लाइट थीम चुनें', 'لائٹ تھیم منتخب کریں'],
        hello: ['Hello', 'नमस्ते', 'سلام'], matchSuccess: ['It’s a match! Open Matches & Chat to say hello.', 'यह एक मैच है! बातचीत शुरू करने के लिए मैच और चैट खोलें।', 'یہ ایک میچ ہے! گفتگو شروع کرنے کے لیے میچز اور چیٹ کھولیں۔'],
        signupInvalid: ['Enter your name, a valid email and a password of at least 8 characters.', 'नाम, सही ईमेल और कम से कम 8 अक्षरों का पासवर्ड दर्ज करें।', 'نام، درست ای میل اور کم از کم 8 حروف کا پاس ورڈ درج کریں۔'],
        phoneInvalid: ['Choose a country code and enter a phone number of 6 to 15 digits, or leave it empty.', 'देश कोड चुनें और 6 से 15 अंकों का फ़ोन नंबर दर्ज करें, या खाली छोड़ें।', 'ملکی کوڈ منتخب کریں اور 6 سے 15 ہندسوں کا فون نمبر درج کریں، یا خالی چھوڑ دیں۔'],
        confirmEmail: ['Check your email to confirm your account, then sign in.', 'अपना खाता सत्यापित करने के लिए ईमेल देखें, फिर साइन इन करें।', 'اکاؤنٹ کی تصدیق کے لیے ای میل دیکھیں، پھر سائن ان کریں۔'],
        signupFailed: ['Could not create your account. If you already signed up, check your email or try signing in.', 'खाता नहीं बन सका। यदि आपने पहले साइन अप किया है, तो ईमेल देखें या साइन इन करें।', 'اکاؤنٹ نہیں بن سکا۔ اگر آپ پہلے سائن اپ کر چکے ہیں تو ای میل دیکھیں یا سائن ان کریں۔'],
        signinInvalid: ['Enter your email and password.', 'अपना ईमेल और पासवर्ड दर्ज करें।', 'اپنا ای میل اور پاس ورڈ درج کریں۔'],
        emailRequired: ['Enter your email address.', 'अपना ईमेल पता दर्ज करें।', 'اپنا ای میل پتہ درج کریں۔'],
        resetSent: ['If an account exists for this address, check your email for a reset link.', 'यदि इस पते से खाता है, तो रीसेट लिंक के लिए अपना ईमेल देखें।', 'اگر اس پتے پر اکاؤنٹ ہے تو ری سیٹ لنک کے لیے اپنا ای میل دیکھیں۔'],
        passwordInvalid: ['Choose a password with at least 8 characters.', 'कम से कम 8 अक्षरों का पासवर्ड चुनें।', 'کم از کم 8 حروف کا پاس ورڈ منتخب کریں۔'],
        profileInvalid: ['Name and bio cannot be empty.', 'नाम और परिचय खाली नहीं हो सकते।', 'نام اور تعارف خالی نہیں ہو سکتے۔'],
        photoInvalid: ['Choose a JPEG, PNG or WebP photo under 5 MB.', '5 MB से कम JPEG, PNG या WebP फ़ोटो चुनें।', '5 MB سے کم JPEG، PNG یا WebP تصویر منتخب کریں۔'],
        chatDisconnected: ['Live chat disconnected. Reopen this conversation to reconnect.', 'लाइव चैट डिस्कनेक्ट हो गई। फिर से जुड़ने के लिए बातचीत खोलें।', 'لائیو چیٹ منقطع ہو گئی۔ دوبارہ رابطے کے لیے گفتگو کھولیں۔']
    };
    const languages = ['en', 'hi', 'ur'];
    let language = languages.includes(localStorage.getItem('soulbond-language')) ? localStorage.getItem('soulbond-language') : 'en';
    const t = key => translations[key]?.[languages.indexOf(language)] || key;
    window.translateSupportNotice = t;
    function translatePage() {
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
        document.querySelectorAll('[data-i18n]').forEach(element => { element.textContent = t(element.dataset.i18n); });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => { element.placeholder = t(element.dataset.i18nPlaceholder); });
        document.querySelectorAll('[data-i18n-aria-label]').forEach(element => { element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel)); });
        document.querySelectorAll('[data-i18n-title]').forEach(element => { element.title = t(element.dataset.i18nTitle); });
        document.querySelectorAll('.match-avatar[data-match-name]').forEach(element => { element.setAttribute('aria-label', `${t('chat')}: ${element.dataset.matchName}`); });
        document.querySelectorAll('[data-like-preview-name]').forEach(element => { element.setAttribute('aria-label', `${t('previewProfile')}: ${element.dataset.likePreviewName}`); });
        document.querySelectorAll('[data-like-back-name]').forEach(element => { element.setAttribute('aria-label', `${t('likeBack')}: ${element.dataset.likeBackName}`); });
        document.querySelectorAll('[data-distance-km]').forEach(element => { element.textContent = t('aboutDistance').replace('{distance}', element.dataset.distanceKm); });
        document.querySelectorAll('.language-switch').forEach(element => { element.value = language; });
    }
    document.querySelectorAll('.language-switch').forEach(element => element.addEventListener('change', () => {
        language = element.value;
        localStorage.setItem('soulbond-language', language);
        translatePage();
    }));
    translatePage();
    const themeButton = $('theme-toggle');
    let theme = localStorage.getItem('soulbond-theme') === 'dark' ? 'dark' : 'light';
    function renderTheme() {
        document.documentElement.dataset.theme = theme;
        const label = t(theme === 'dark' ? 'lightTheme' : 'darkTheme');
        themeButton.textContent = theme === 'dark' ? '☀' : '☾';
        themeButton.setAttribute('aria-label', label);
        themeButton.title = label;
        $('profile-theme-toggle').textContent = label;
    }
    function toggleTheme() {
        theme = theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('soulbond-theme', theme);
        renderTheme();
    }
    themeButton.addEventListener('click', toggleTheme);
    $('profile-theme-toggle').addEventListener('click', toggleTheme);
    document.querySelectorAll('.language-switch').forEach(element => element.addEventListener('change', renderTheme));
    renderTheme();
    const defaultFilters = () => ({ gender: 'Everyone', intention: 'Any', vibes: [], verified: false, active: false });
    const state = { client: null, user: null, profile: null, editing: false, feed: [], channel: null, chat: null, chatProfile: null, request: 0, minAge: 18, maxAge: 45, maxDistance: 50, nearby: false, filters: defaultFilters(), lastActivity: 0 };
    const bucket = 'soulbond-profile-photos';

    function status(id, message, kind = 'error') {
        const node = $(id);
        node.textContent = message;
        node.className = message ? kind : '';
    }

    function greeting() {
        $('dashboard-greeting').textContent = `${t('hello')}, ${state.profile.name.split(' ')[0]}`;
    }
    document.querySelectorAll('.language-switch').forEach(element => element.addEventListener('change', () => {
        if (state.profile) greeting();
    }));

    function showPage(name) {
        document.body.classList.toggle('member-view', name === 'onboarding' || name === 'dashboard');
        switchPage(name);
    }

    function displayError(id, error) {
        console.error(error);
        status(id, error.message || 'Something went wrong. Please try again.');
    }

    async function client() {
        window.getSbClient = client;
        if (state.client) return state.client;
        const response = await fetch('/api/public-config', { cache: 'no-store' });
        if (!response.ok) throw new Error('Supabase configuration is unavailable. Check the server setup.');
        const config = await response.json();
        if (!window.supabase) throw new Error('Supabase library could not be loaded.');
        state.client = supabase.createClient(config.url, config.key);
        state.client.auth.onAuthStateChange((event, session) => {
            if (event === 'PASSWORD_RECOVERY' && session) {
                state.user = session.user;
                document.body.classList.remove('member-view');
                openAuth('reset');
            }
        });
        return state.client;
    }

    async function routeUser(user) {
        state.user = user;
        state.nearby = false;
        state.minAge = 18;
        state.maxAge = 45;
        state.maxDistance = 50;
        state.filters = defaultFilters();
        state.lastActivity = 0;
        $('location-country').value = '';
        status('location-status', '');
        const { data, error } = await (await client()).from('sb_profiles').select('*').eq('id', user.id).maybeSingle();
        if (error) throw new Error('Could not load your profile. Make sure the Supabase setup SQL has been run.');
        if (data?.is_banned) {
            const result = await (await client()).auth.signOut();
            if (result.error) throw result.error;
            state.user = null;
            state.profile = null;
            throw new Error('This account has been suspended. Please contact support.');
        }
        state.profile = data;
        if (!data) {
            state.editing = false;
            $('onboarding').querySelector('.setup-shell').append($('profile-form'));
            fillProfileForm();
            showPage('onboarding');
        } else {
            const locationResult = await (await client()).from('sb_locations').select('country_code').eq('user_id', user.id).maybeSingle();
            if (!locationResult.error && locationResult.data) {
                state.nearby = true;
                $('location-country').value = locationResult.data.country_code;
                status('location-status', t('nearbyOn'), 'success');
            }
            greeting();
            showPage('dashboard');
            await dashboardTab('discover');
            if (locationResult.error) {
                displayError('location-status', locationResult.error);
            }
        }
    }

    $('signup-country-code').addEventListener('change', () => {
        $('signup-other-code').hidden = $('signup-country-code').value !== 'other';
    });

    window.createAccount = async function () {
        const button = $('signup-panel').querySelector('button');
        if (button.disabled) return;
        const name = $('signup-name').value.trim();
        const email = $('signup-email').value.trim();
        const mobile = $('signup-mobile').value.trim();
        const selectedCode = $('signup-country-code').value;
        const countryCode = selectedCode === 'other' ? $('signup-other-code').value.trim() : selectedCode;
        const password = $('signup-password').value;
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
            return status('signup-status', t('signupInvalid'));
        }
        if (mobile && (!/^\+[1-9]\d{0,2}$/.test(countryCode) || !/^\d{6,15}$/.test(mobile))) {
            return status('signup-status', t('phoneInvalid'));
        }
        button.disabled = true;
        try {
            status('signup-status', '');
            const { data, error } = await (await client()).auth.signUp({
                email, password, options: { data: { full_name: name, mobile: mobile ? countryCode + mobile : null } }
            });
            if (error) throw error;
            $('signup-password').value = '';
            if (!data.session) {
                status('signup-status', t('confirmEmail'), 'success');
                return;
            }
            await routeUser(data.user);
        } catch (error) {
            if (error.status >= 500) {
                console.error(error);
                status('signup-status', t('signupFailed'));
            } else {
                displayError('signup-status', error);
            }
        } finally { button.disabled = false; }
    };

    window.signIn = async function () {
        const email = $('signin-identity').value.trim();
        const password = $('signin-password').value;
        if (!email || !password) return status('signin-status', t('signinInvalid'));
        try {
            status('signin-status', '');
            const { data, error } = await (await client()).auth.signInWithPassword({ email, password });
            if (error) throw error;
            $('signin-password').value = '';
            await routeUser(data.user);
        } catch (error) { displayError('signin-status', error); }
    };

    window.sendResetLink = async function () {
        const email = $('forgot-identity').value.trim();
        if (!email) return status('forgot-status', t('emailRequired'));
        try {
            const { error } = await (await client()).auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/' });
            if (error) throw error;
            status('forgot-status', t('resetSent'), 'success');
        } catch (error) { displayError('forgot-status', error); }
    };

    window.updatePassword = async function () {
        const password = $('reset-password').value;
        if (password.length < 8) return status('reset-status', t('passwordInvalid'));
        try {
            const { error } = await (await client()).auth.updateUser({ password });
            if (error) throw error;
            $('reset-password').value = '';
            status('reset-status', '');
            await routeUser(state.user);
        } catch (error) { displayError('reset-status', error); }
    };

    async function photoUrl(path) {
        const { data, error } = await (await client()).storage.from(bucket).createSignedUrl(path, 60);
        if (error) throw new Error('Unable to load a profile photo. Check the storage setup.');
        return data.signedUrl;
    }

    function fillProfileForm() {
        const p = state.profile;
        $('profile-form').reset();
        if ($('photo-preview').dataset.objectUrl) {
            URL.revokeObjectURL($('photo-preview').dataset.objectUrl);
            delete $('photo-preview').dataset.objectUrl;
        }
        $('profile-name').value = p?.name || state.user?.user_metadata?.full_name || '';
        $('profile-age').value = p?.age || '';
        $('profile-gender').value = p?.gender || '';
        $('profile-interest').value = p?.interested_in || '';
        $('profile-bio').value = p?.bio || '';
        $('profile-intention').value = p?.looking_for || '';
        setChoices('profile-vibe', p?.vibes || []);
        $('profile-photo').required = !p;
        $('photo-preview').hidden = true;
        $('setup-title').dataset.i18n = p ? 'editTitle' : 'setupTitle';
        $('setup-title').textContent = t($('setup-title').dataset.i18n);
        $('profile-cancel').hidden = !p;
        status('profile-form-status', '');
    }

    $('profile-photo').addEventListener('change', () => {
        const file = $('profile-photo').files[0];
        const preview = $('photo-preview');
        if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
        if (!file) { preview.hidden = true; return; }
        preview.dataset.objectUrl = URL.createObjectURL(file);
        preview.src = preview.dataset.objectUrl;
        preview.hidden = false;
    });

    async function compressPhoto(file) {
        const source = URL.createObjectURL(file);
        try {
            const image = new Image();
            await new Promise((resolve, reject) => {
                image.onload = resolve;
                image.onerror = () => reject(new Error('Could not read the selected image.'));
                image.src = source;
            });
            let scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
            const canvas = document.createElement('canvas');
            while (true) {
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const context = canvas.getContext('2d');
                if (!context) throw new Error('Image compression is unavailable in this browser.');
                context.fillStyle = '#fff';
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                for (const quality of [0.85, 0.7, 0.55, 0.4]) {
                    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
                    if (!blob) throw new Error('Could not compress the selected image.');
                    if (blob.size <= 300000) return blob;
                }
                if (Math.max(canvas.width, canvas.height) <= 128) break;
                scale *= 0.75;
            }
            throw new Error('Could not compress this photo below 300 KB. Please choose another image.');
        } finally { URL.revokeObjectURL(source); }
    }

    $('profile-form').addEventListener('submit', async event => {
        event.preventDefault();
        const button = $('profile-save');
        const file = $('profile-photo').files[0];
        const name = $('profile-name').value.trim();
        const bio = $('profile-bio').value.trim();
        if (!name || !bio) return status('profile-form-status', t('profileInvalid'));
        if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) {
            return status('profile-form-status', t('photoInvalid'));
        }
        let uploadedPath;
        button.disabled = true;
        try {
            const db = await client();
            const wasEditing = state.editing;
            const previousPath = state.profile?.photo_path;
            let path = state.profile?.photo_path;
            if (file) {
                const compressed = await compressPhoto(file);
                uploadedPath = `${state.user.id}/${crypto.randomUUID()}`;
                const { error } = await db.storage.from(bucket).upload(uploadedPath, compressed, { contentType: 'image/jpeg' });
                if (error) throw error;
                path = uploadedPath;
            }
            if (!path) throw new Error('Please select a profile photo.');
            const profile = {
                id: state.user.id, name, age: Number($('profile-age').value), gender: $('profile-gender').value,
                interested_in: $('profile-interest').value, bio, photo_path: path,
                looking_for: $('profile-intention').value || null, vibes: selectedChoices('profile-vibe')
            };
            const { data, error } = await db.from('sb_profiles').upsert(profile).select().single();
            if (error) throw error;
            uploadedPath = null;
            state.profile = data;
            if ($('photo-preview').dataset.objectUrl) {
                URL.revokeObjectURL($('photo-preview').dataset.objectUrl);
                delete $('photo-preview').dataset.objectUrl;
            }
            if (previousPath && previousPath !== path) {
                const { error: removalError } = await db.storage.from(bucket).remove([previousPath]);
                if (removalError) console.error('Could not remove the previous profile photo:', removalError);
            }
            greeting();
            state.editing = false;
            $('dashboard-profile').hidden = false;
            $('edit-profile').hidden = false;
            $('onboarding').querySelector('.setup-shell').append($('profile-form'));
            showPage('dashboard');
            await dashboardTab(wasEditing ? 'profile' : 'discover');
        } catch (error) {
            if (uploadedPath) {
                const { error: cleanupError } = await state.client.storage.from(bucket).remove([uploadedPath]);
                if (cleanupError) console.error('Could not remove unused photo:', cleanupError);
            }
            displayError('profile-form-status', error);
        } finally { button.disabled = false; }
    });

    $('profile-cancel').addEventListener('click', () => {
        state.editing = false;
        $('dashboard-profile').hidden = false;
        $('edit-profile').hidden = false;
        $('onboarding').querySelector('.setup-shell').append($('profile-form'));
        dashboardTab('profile');
    });
    $('change-password-form').addEventListener('submit', async event => {
        event.preventDefault();
        const password = $('change-password').value;
        if (password.length < 8) return status('change-password-status', t('passwordInvalid'));
        if (password !== $('confirm-password').value) return status('change-password-status', t('passwordsMismatch'));
        const button = $('change-password-submit');
        button.disabled = true;
        try {
            const { error } = await (await client()).auth.updateUser({ password });
            if (error) throw error;
            $('change-password').value = '';
            $('confirm-password').value = '';
            status('change-password-status', t('passwordChanged'), 'success');
        } catch (error) { displayError('change-password-status', error); }
        finally { button.disabled = false; }
    });
    async function submitAccountRequest(kind, statusId, button, errorStatusId = statusId) {
        if (button.disabled) return false;
        button.disabled = true;
        try {
            const { error } = await (await client()).from('sb_account_requests').insert({ user_id: state.user.id, kind });
            if (error && error.code === '23505') {
                status(statusId, t('requestPending'), 'success');
            } else if (error) {
                throw error;
            } else {
                status(statusId, t('requestSent'), 'success');
            }
            return true;
        } catch (error) {
            displayError(errorStatusId, error);
            return false;
        } finally { button.disabled = false; }
    }
    $('verification-request').addEventListener('click', () => submitAccountRequest('verification', 'verification-status', $('verification-request')));
    $('delete-account').addEventListener('click', () => {
        status('delete-account-dialog-status', '');
        $('delete-account-dialog').showModal();
    });
    $('delete-account-cancel').addEventListener('click', () => $('delete-account-dialog').close());
    $('delete-account-confirm').addEventListener('click', async () => {
        if (await submitAccountRequest('deletion', 'delete-account-status', $('delete-account-confirm'), 'delete-account-dialog-status')) {
            $('delete-account-dialog').close();
        }
    });
    const regionCodes = ('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' ');
    function populateCountries() {
        const select = $('location-country');
        const selected = select.value;
        const names = new Intl.DisplayNames([language], { type: 'region' });
        const options = regionCodes.map(code => ({ code, name: names.of(code) || code }))
            .sort((a, b) => a.name.localeCompare(b.name, language));
        const placeholder = node('option', '', t('selectCountry'));
        placeholder.value = '';
        select.replaceChildren(placeholder);
        for (const country of options) {
            const option = node('option', '', country.name);
            option.value = country.code;
            select.append(option);
        }
        select.value = selected;
    }
    populateCountries();
    document.querySelectorAll('.language-switch').forEach(element => element.addEventListener('change', populateCountries));
    let locationPending = false;
    function setLocationPending(pending) {
        locationPending = pending;
        $('location-enable').disabled = pending;
        $('location-disable').disabled = pending;
    }
    $('location-enable').addEventListener('click', async () => {
        if (locationPending) return;
        const country = $('location-country').value;
        if (!regionCodes.includes(country)) return status('location-status', t('chooseCountry'));
        if (!navigator.geolocation) return status('location-status', t('geoUnavailable'));
        const user = state.user;
        setLocationPending(true);
        try {
            const position = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: false, timeout: 15000, maximumAge: 300000
            }));
            const { latitude, longitude } = position.coords;
            if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
                throw new Error(t('geoDenied'));
            }
            if (state.user !== user) throw new Error('Your session changed. Please try again.');
            const { error } = await (await client()).from('sb_locations').upsert({
                user_id: user.id, latitude: Math.round(latitude * 10) / 10,
                longitude: Math.round(longitude * 10) / 10, country_code: country, updated_at: new Date().toISOString()
            });
            if (error) throw error;
            if (state.user !== user) return;
            state.nearby = true;
            status('location-status', t('nearbyOn'), 'success');
        } catch (error) {
            if (typeof error.code === 'number') status('location-status', t('geoDenied'));
            else displayError('location-status', error);
        } finally { setLocationPending(false); }
    });
    $('location-disable').addEventListener('click', async () => {
        if (locationPending) return;
        const user = state.user;
        setLocationPending(true);
        try {
            const { error } = await (await client()).from('sb_locations').delete().eq('user_id', user.id);
            if (error) throw error;
            if (state.user !== user) return;
            state.nearby = false;
            status('location-status', t('nearbyOff'), 'success');
        } catch (error) { displayError('location-status', error); }
        finally { setLocationPending(false); }
    });
    $('edit-profile').addEventListener('click', () => {
        state.editing = true;
        fillProfileForm();
        $('dashboard-profile').hidden = true;
        $('edit-profile').hidden = true;
        $('profile-edit-slot').append($('profile-form'));
    });
    $('logout').addEventListener('click', async () => {
        try {
            ++state.request;
            await closeChannel();
            const { error } = await (await client()).auth.signOut();
            if (error) throw error;
            state.user = null;
            state.profile = null;
            state.nearby = false;
            $('change-password').value = '';
            $('confirm-password').value = '';
            status('change-password-status', '');
            status('verification-status', '');
            status('delete-account-status', '');
            if ($('delete-account-dialog').open) $('delete-account-dialog').close();
            if ($('like-preview').open) $('like-preview').close();
            if ($('filter-dialog').open) $('filter-dialog').close();
            state.editing = false;
            $('dashboard-profile').hidden = false;
            $('edit-profile').hidden = false;
            $('onboarding').querySelector('.setup-shell').append($('profile-form'));
            showPage('home');
        } catch (error) { displayError('dashboard-status', error); }
    });

    function node(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function translatedNode(tag, className, key) {
        const element = node(tag, className, t(key));
        element.dataset.i18n = key;
        return element;
    }
    function empty(id, key) { $(id).replaceChildren(translatedNode('div', 'empty-state', key)); }

    function selectedChoices(name) {
        return Array.from(document.querySelectorAll(`input[name="${name}"]`)).filter(input => input.checked).map(input => input.value);
    }
    function setChoices(name, values) {
        document.querySelectorAll(`input[name="${name}"]`).forEach(input => { input.checked = values.includes(input.value); });
    }
    function setFilterInputs(filters) {
        setChoices('filter-gender', [filters.gender]);
        setChoices('filter-intention', [filters.intention]);
        setChoices('filter-vibe', filters.vibes);
        $('filter-verified').checked = filters.verified;
        $('filter-active').checked = filters.active;
    }
    function openFilters() {
        $('age-min').value = state.minAge;
        $('age-max').value = state.maxAge;
        $('distance-max').value = state.maxDistance;
        $('distance-max').disabled = !state.nearby;
        $('distance-value').textContent = `${state.maxDistance} km`;
        $('distance-help').textContent = t(state.nearby ? 'distancePriority' : 'distanceDisabled');
        setFilterInputs(state.filters);
        status('filter-status', '');
        $('filter-dialog').showModal();
    }
    $('open-filters').addEventListener('click', openFilters);
    $('close-filters').addEventListener('click', () => $('filter-dialog').close());
    $('reset-filters').addEventListener('click', () => {
        $('age-min').value = 18;
        $('age-max').value = 45;
        $('distance-max').value = 50;
        $('distance-value').textContent = '50 km';
        setFilterInputs(defaultFilters());
        status('filter-status', '');
    });
    $('distance-max').addEventListener('input', () => { $('distance-value').textContent = `${$('distance-max').value} km`; });
    document.querySelectorAll('.language-switch').forEach(element => element.addEventListener('change', () => {
        $('distance-help').textContent = t(state.nearby ? 'distancePriority' : 'distanceDisabled');
    }));
    $('age-filter').addEventListener('submit', event => {
        event.preventDefault();
        const min = Number($('age-min').value), max = Number($('age-max').value);
        const distance = Number($('distance-max').value);
        if (!Number.isInteger(min) || !Number.isInteger(max) || min < 18 || max > 80 || min > max) {
            return status('filter-status', t('ageError'));
        }
        if (!Number.isInteger(distance) || distance < 10 || distance > 500 || distance % 10 !== 0) return status('filter-status', t('distanceInvalid'));
        const gender = selectedChoices('filter-gender')[0];
        const intention = selectedChoices('filter-intention')[0];
        if (!gender || !intention) return status('filter-status', t('filterTitle'));
        state.minAge = min;
        state.maxAge = max;
        state.maxDistance = distance;
        state.filters = { gender, intention, vibes: selectedChoices('filter-vibe'), verified: $('filter-verified').checked, active: $('filter-active').checked };
        $('filter-dialog').close();
        dashboardTab('discover');
    });

    async function getProfiles(ids) {
        if (!ids.length) return [];
        const { data, error } = await (await client()).from('sb_profiles').select('*').in('id', ids);
        if (error) throw error;
        return data;
    }

    async function recordActivity() {
        if (Date.now() - state.lastActivity < 300000) return;
        const { error } = await (await client()).rpc('sb_record_activity');
        if (error) throw error;
        state.lastActivity = Date.now();
    }
    window.dashboardTab = async function (tab) {
        const request = ++state.request;
        if (tab !== 'likes' && $('like-preview').open) $('like-preview').close();
        if (tab !== 'discover' && $('filter-dialog').open) $('filter-dialog').close();
        for (const name of ['discover', 'moments', 'matches', 'likes', 'profile']) {
            $('dash-' + name).hidden = name !== tab;
            const button = document.querySelector(`[data-tab="${name}"]`);
            button.classList.toggle('active', name === tab);
            if (name === tab) button.setAttribute('aria-current', 'page');
            else button.removeAttribute('aria-current');
        }
        status('dashboard-status', '');
        if (tab !== 'matches') await closeChannel();
        let discoveryLoaded = tab !== 'discover';
        try {
            if (tab === 'discover') {
                await loadDiscovery(request);
                discoveryLoaded = true;
            }
            if (tab === 'matches') await loadMatches(request);
            if (tab === 'moments' && window.renderMoments) { window.renderMoments(); } if (tab === 'likes') await loadLikes(request);
            if (tab === 'profile') await renderProfile(request);
            await recordActivity();
        } catch (error) {
            if (request !== state.request) return;
            if (!discoveryLoaded) {
                console.error('Could not load discovery:', error);
                const container = node('div', 'empty-state');
                const message = error.code === 'PGRST202' || error.code === '42P01' || error.code === '42883'
                    ? t('discoverySetup') : error.message || t('discoveryTimeout');
                const retry = translatedNode('button', 'expand-search', 'retry');
                retry.type = 'button';
                retry.onclick = () => dashboardTab('discover');
                container.append(node('p', '', message), retry);
                $('discovery-card').replaceChildren(container);
            } else displayError('dashboard-status', error);
        }
    };

    async function loadDiscovery(request) {
        empty('discovery-card', 'finding');
        const db = await client();
        let timer;
        let result;
        try {
            result = await Promise.race([
                db.rpc('sb_discover_filtered', {
                    min_age: state.minAge, max_age: state.maxAge, priority_km: state.nearby ? state.maxDistance : null,
                    show_gender: state.filters.gender, intention: state.filters.intention,
                    selected_vibes: state.filters.vibes, verified_only: state.filters.verified, active_only: state.filters.active
                }),
                new Promise((resolve, reject) => {
                    timer = setTimeout(() => reject(new Error(t('discoveryTimeout'))), 12000);
                })
            ]);
        } finally { clearTimeout(timer); }
        const { data, error } = result;
        if (error) throw error;
        if (request !== state.request) return;
        state.feed = data;
        await renderDiscovery(request);
    }

    async function renderDiscovery(request) {
        const profile = state.feed[0];
        if (!profile) {
            const url = await photoUrl(state.profile.photo_path);
            if (request !== state.request) return;
            const container = node('div', 'discovery-empty');
            const radar = node('div', 'discovery-radar');
            const avatar = node('img'); avatar.src = url; avatar.alt = '';
            radar.append(avatar);
            const strict = state.filters.gender !== 'Everyone' || state.filters.intention !== 'Any' || state.filters.vibes.length || state.filters.verified || state.filters.active;
            const button = translatedNode('button', 'expand-search', strict ? 'relaxFilters' : 'expandSearch');
            button.type = 'button';
            button.onclick = strict ? () => { state.filters = defaultFilters(); dashboardTab('discover'); } : openFilters;
            container.append(radar, translatedNode('h2', '', state.nearby ? 'seenNearby' : 'noSearchProfiles'), translatedNode('p', '', 'expandSearchCopy'), button);
            $('discovery-card').replaceChildren(container);
            return;
        }
        const url = await photoUrl(profile.photo_path);
        if (request !== state.request) return;
        const card = node('article', 'discovery-card');
        const photo = node('div', 'discovery-photo');
        const image = node('img'); image.src = url; image.alt = `Profile photo of ${profile.name}`;
        const info = node('div', 'discovery-info');
        const preference = node('div', 'discovery-tags');
        const genderKey = { Man: 'man', Woman: 'woman', 'Non-binary': 'nonbinary', Everyone: 'everyone' };
        const interest = node('span', 'discovery-tag');
        interest.append(translatedNode('span', '', 'interested'), document.createTextNode(': '), translatedNode('span', '', genderKey[profile.interested_in]));
        preference.append(interest);
        if (Number.isInteger(profile.distance_km)) {
            const distance = node('span', 'discovery-tag', t('aboutDistance').replace('{distance}', profile.distance_km));
            distance.dataset.distanceKm = profile.distance_km;
            preference.append(distance);
        }
        info.append(node('h2', '', `${profile.name}, ${profile.age}`), node('p', '', profile.bio), preference);
        const actions = node('div', 'swipe-actions');
        function swipeButton(symbol, key, className, disabled = false) {
            const button = node('button', `swipe-action ${className}`, symbol);
            button.type = 'button';
            button.disabled = disabled;
            button.dataset.i18nAriaLabel = key;
            button.dataset.i18nTitle = disabled ? 'comingSoon' : key;
            button.setAttribute('aria-label', t(key));
            button.title = t(button.dataset.i18nTitle);
            return button;
        }
        const rewind = swipeButton('↶', 'rewind', 'action-rewind', true);
        const pass = swipeButton('×', 'passLabel', 'action-pass');
        const superLike = swipeButton('★', 'superLike', 'action-super', true);
        const like = swipeButton('♥', 'likeLabel', 'action-like');
        pass.onclick = () => swipe(profile.id, false);
        like.onclick = () => swipe(profile.id, true);
        actions.append(rewind, pass, superLike, like);
        let startX = null;
        image.addEventListener('touchstart', event => { startX = event.changedTouches[0].clientX; }, { passive: true });
        image.addEventListener('touchend', event => {
            if (startX === null) return;
            const delta = event.changedTouches[0].clientX - startX;
            startX = null;
            if (Math.abs(delta) >= 80) swipe(profile.id, delta > 0);
        }, { passive: true });
        photo.append(image, info);
        card.append(photo, actions);
        $('discovery-card').replaceChildren(card);
    }

    let swipePending = false;
    async function swipe(id, liked) {
        if (swipePending) return;
        swipePending = true;
        try {
            const { data: matched, error } = await (await client()).rpc('sb_record_swipe', { target: id, is_like: liked });
            if (error) throw error;
            await dashboardTab('discover');
            if (matched) status('dashboard-status', t('matchSuccess'), 'success');
        } catch (error) { displayError('dashboard-status', error); }
        finally { swipePending = false; }
    }

    async function personRow(profile, label, action, existingUrl) {
        const row = node('div', 'person-row');
        const img = node('img'); img.src = existingUrl || await photoUrl(profile.photo_path); img.alt = '';
        const details = node('div'); details.append(node('strong', '', `${profile.name}, ${profile.age}`));
        const button = translatedNode('button', '', label); button.onclick = action;
        row.append(img, details, button);
        return row;
    }

    async function loadMatches(request) {
        $('chat-panel').hidden = true;
        $('matches-heading').hidden = false;
        $('matches-overview').hidden = false;
        $('match-rail-section').hidden = true;
        empty('matches-list', 'loadingMatches');
        const { data: matches, error } = await (await client()).from('sb_matches').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        const profiles = await getProfiles(matches.map(m => m.user_1 === state.user.id ? m.user_2 : m.user_1));
        const items = await Promise.all(matches.map(async match => {
            const profile = profiles.find(p => p.id === (match.user_1 === state.user.id ? match.user_2 : match.user_1));
            if (!profile) return null;
            const url = await photoUrl(profile.photo_path);
            return { match, profile, url };
        }));
        if (request !== state.request) return;
        const valid = items.filter(Boolean);
        if (!valid.length) return empty('matches-list', 'noMatches');
        const rows = await Promise.all(valid.map(({ match, profile, url }) => personRow(profile, 'chat', () => openChat(match, profile), url)));
        const avatars = valid.map(({ match, profile, url }) => {
            const button = node('button', 'match-avatar');
            button.type = 'button';
            const img = node('img'); img.src = url; img.alt = '';
            button.append(img, node('span', '', profile.name.split(' ')[0]));
            button.dataset.matchName = profile.name;
            button.setAttribute('aria-label', `${t('chat')}: ${profile.name}`);
            button.onclick = () => openChat(match, profile);
            return button;
        });
        if (request !== state.request) return;
        $('match-rail').replaceChildren(...avatars);
        $('match-rail-section').hidden = false;
        $('matches-list').replaceChildren(...rows);
    }

    async function loadLikes(request) {
        empty('likes-list', 'loadingLikes');
        const { data: likes, error } = await (await client()).from('sb_swipes').select('user_id').eq('target_id', state.user.id).eq('liked', true);
        if (error) throw error;
        const profiles = await getProfiles(likes.map(l => l.user_id));
        const cards = await Promise.all(profiles.map(async profile => {
            const url = await photoUrl(profile.photo_path);
            const card = node('article', 'like-card');
            const preview = node('button', 'like-card-preview');
            preview.type = 'button';
            const photo = node('img'); photo.src = url; photo.alt = '';
            const name = node('span', 'like-card-name', `${profile.name}, ${profile.age}`);
            preview.append(photo, name);
            preview.setAttribute('aria-label', `${t('previewProfile')}: ${profile.name}`);
            preview.dataset.likePreviewName = profile.name;
            preview.onclick = () => openLikePreview(profile);
            const like = node('button', 'like-back-action', '♥');
            like.type = 'button';
            like.setAttribute('aria-label', `${t('likeBack')}: ${profile.name}`);
            like.dataset.likeBackName = profile.name;
            like.onclick = () => swipe(profile.id, true);
            card.append(preview, like);
            return card;
        }));
        if (request !== state.request) return;
        if (!cards.length) return empty('likes-list', 'noLikes');
        $('likes-list').replaceChildren(...cards);
    }

    async function openLikePreview(profile) {
        const request = ++state.request;
        try {
            const url = await photoUrl(profile.photo_path);
            if ($('dash-likes').hidden || request !== state.request) return;
            $('like-preview-name').textContent = `${profile.name}, ${profile.age}`;
            $('like-preview-bio').textContent = profile.bio;
            $('like-preview-photo').src = url;
            $('like-preview-back').onclick = () => {
                $('like-preview').close();
                swipe(profile.id, true);
            };
            if (!$('like-preview').open) $('like-preview').showModal();
        } catch (error) { if (request === state.request) displayError('dashboard-status', error); }
    }
    $('like-preview-close').addEventListener('click', () => $('like-preview').close());

    async function renderProfile(request) {
        const p = state.profile;
        const url = await photoUrl(p.photo_path);
        if (request !== state.request) return;
        greeting();
        const summary = node('div', 'profile-summary');
        const img = node('img'); img.src = url; img.alt = 'Your profile photo';
        const preferences = node('p');
        const genderKey = { Man: 'man', Woman: 'woman', 'Non-binary': 'nonbinary', Everyone: 'everyone' };
        preferences.append(translatedNode('span', '', genderKey[p.gender]), document.createTextNode(' · '), translatedNode('span', '', 'interested'), document.createTextNode(': '), translatedNode('span', '', genderKey[p.interested_in]));
        summary.append(img, node('h2', '', `${p.name}, ${p.age}`), preferences, node('p', '', p.bio));
        $('dashboard-profile').replaceChildren(summary);
    }

    async function closeChannel() {
        state.chat = null;
        state.chatProfile = null;
        if (state.channel) {
            const channel = state.channel;
            state.channel = null;
            await state.client.removeChannel(channel);
        }
    }

    window.closeDashboardChat = async function () { await closeChannel(); await dashboardTab('matches'); };

    async function openChat(match, profile) {
        const request = ++state.request;
        try {
            await closeChannel();
            if (request !== state.request) return;
            state.chat = match.id;
            state.chatProfile = profile;
            $('matches-heading').hidden = true;
            $('matches-overview').hidden = true;
            $('chat-panel').hidden = false;
            $('conversation-title').textContent = profile.name;
            $('conversation-avatar').src = await photoUrl(profile.photo_path);
            if (state.chat !== match.id || request !== state.request) return;
            $('conversation-messages').replaceChildren();
            const db = await client();
            state.channel = db.channel(`chat-${match.id}`)
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'sb_messages', filter: `match_id=eq.${match.id}` }, () => refreshMessages(match.id))
                .subscribe((stateName) => {
                    if (stateName === 'SUBSCRIBED') refreshMessages(match.id);
                    if (['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(stateName) && state.chat === match.id) {
                        status('dashboard-status', t('chatDisconnected'));
                    }
                });
            await refreshMessages(match.id);
        } catch (error) { displayError('dashboard-status', error); }
    }

    async function refreshMessages(matchId) {
        try {
            const { data, error } = await (await client()).from('sb_messages').select('*').eq('match_id', matchId).order('created_at');
            if (error) throw error;
            if (state.chat !== matchId) return;
            const list = $('conversation-messages');
            list.replaceChildren(...data.map(message => node('div', 'conversation-message' + (message.sender_id === state.user.id ? ' own' : ''), message.body)));
            list.scrollTop = list.scrollHeight;
        } catch (error) { displayError('dashboard-status', error); }
    }

    let safetyAction = null;
    function openSafety(action) {
        if (!state.chat || !state.chatProfile) return;
        safetyAction = action;
        $('safety-title').dataset.i18n = action;
        $('safety-title').textContent = t(action);
        $('safety-copy').dataset.i18n = action === 'block' ? 'blockCopy' : 'reportCopy';
        $('safety-copy').textContent = t($('safety-copy').dataset.i18n);
        $('safety-submit').dataset.i18n = action;
        $('safety-submit').textContent = t(action);
        $('report-fields').hidden = action !== 'report';
        $('report-reason').required = action === 'report';
        $('report-reason').value = '';
        status('safety-status', '');
        $('safety-dialog').showModal();
    }
    $('block-user').addEventListener('click', () => openSafety('block'));
    $('report-user').addEventListener('click', () => openSafety('report'));
    $('safety-cancel').addEventListener('click', () => $('safety-dialog').close());
    $('safety-form').addEventListener('submit', async event => {
        event.preventDefault();
        const target = state.chatProfile?.id;
        const action = safetyAction;
        if (!target || !['block', 'report'].includes(action)) return;
        const reason = $('report-reason').value.trim();
        if (action === 'report' && !reason) return status('safety-status', t('reasonRequired'));
        const button = $('safety-submit');
        button.disabled = true;
        try {
            const db = await client();
            const result = action === 'block'
                ? await db.from('sb_blocks').insert({ blocker_id: state.user.id, blocked_id: target })
                : await db.from('sb_reports').insert({ reporter_id: state.user.id, reported_id: target, reason });
            if (result.error) throw result.error;
            $('safety-dialog').close();
            if (action === 'block') await closeDashboardChat();
            status('dashboard-status', t(action === 'block' ? 'blocked' : 'reported'), 'success');
        } catch (error) { displayError('safety-status', error); }
        finally { button.disabled = false; }
    });

    $('conversation-form').addEventListener('submit', async event => {
        event.preventDefault();
        const input = $('conversation-input');
        const body = input.value.trim();
        if (!body || !state.chat) return;
        const matchId = state.chat;
        const button = event.currentTarget.querySelector('button');
        button.disabled = true;
        try {
            const { error } = await (await client()).from('sb_messages').insert({ match_id: matchId, sender_id: state.user.id, body });
            if (error) throw error;
            input.value = '';
            await refreshMessages(matchId);
        } catch (error) { displayError('dashboard-status', error); }
        finally { button.disabled = false; }
    });

    client().then(async db => {
        const { data, error } = await db.auth.getSession();
        if (error) throw error;
        if (data.session && !location.hash.includes('type=recovery')) await routeUser(data.session.user);
    }).catch(error => {
        displayError('signin-status', error);
        status('home-status', error.message || 'Unable to load your session.');
    });
})();



/* === 100% REAL MULTIPLAYER: MOMENTS, PARTY ROOMS & SOUL MATCHMAKING === */
(function initRealMultiplayer() {
    let pollTimer = null;
    let countdownTimer = null;

    let _cachedSupa = null;
    async function getSupa() {
        if (_cachedSupa) return _cachedSupa;
        if (typeof window.getSbClient === 'function') {
            _cachedSupa = await window.getSbClient();
            if (_cachedSupa) return _cachedSupa;
        }
        const res = await fetch('/api/public-config');
        const cfg = await res.json();
        _cachedSupa = window.supabase.createClient(cfg.url, cfg.key);
        return _cachedSupa;
    }

    async function getMe(db) {
        const { data } = await db.auth.getUser();
        const user = data?.user;
        const profileName = (document.querySelector('.profile-summary h2')?.textContent || '').split(',')[0].trim();
        const profileAvatar = document.querySelector('.profile-summary img')?.src || '';
        return {
            id: user?.id || null,
            name: profileName || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Member',
            avatar: profileAvatar
        };
    }

    let selectedPhotoData = '';
    document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'moment-photo-input') {
            const file = e.target.files[0];
            if (!file) return;
            const nameEl = document.getElementById('moment-file-name');
            if (nameEl) nameEl.textContent = file.name;
            const reader = new FileReader();
            reader.onload = () => {
                selectedPhotoData = reader.result;
                const prev = document.getElementById('moment-preview');
                if (prev) { prev.src = selectedPhotoData; prev.hidden = false; }
            };
            reader.readAsDataURL(file);
        }
    });

    document.addEventListener('click', async (e) => {
        if (e.target && e.target.id === 'moment-post-btn') {
            const capEl = document.getElementById('moment-caption');
            const caption = (capEl ? capEl.value : '').trim();
            if (!caption && !selectedPhotoData) return alert('Please write something or select a photo!');
            const btn = e.target;
            btn.disabled = true; btn.textContent = 'Posting...';
            try {
                const db = await getSupa();
                const me = await getMe(db);
                const { error } = await db.from('sb_moments').insert({
                    author_name: me.name, author_avatar: me.avatar, caption: caption, photo_url: selectedPhotoData || null
                });
                if (error) throw error;
                if (capEl) capEl.value = '';
                selectedPhotoData = '';
                const prev = document.getElementById('moment-preview');
                if (prev) { prev.src = ''; prev.hidden = true; }
                const nameEl = document.getElementById('moment-file-name');
                if (nameEl) nameEl.textContent = '';
                await renderMoments();
            } catch (err) { alert('Error posting moment: ' + (err.message || err)); }
            finally { btn.disabled = false; btn.textContent = 'Post Moment'; }
        }
    });

    window.renderMoments = async function renderMoments() {
        const container = document.getElementById('moments-feed-list');
        if (!container) return;
        try {
            const db = await getSupa();
            const { data: list, error } = await db.from('sb_moments').select('*').order('created_at', { ascending: false }).limit(30);
            if (error) throw error;
            if (!list || !list.length) {
                container.innerHTML = '<div class="empty-state">No moments posted yet. Be the first to share a photo or thought!</div>';
                return;
            }
            container.innerHTML = list.map(m => {
                const comms = Array.isArray(m.comments) ? m.comments : [];
                const timeStr = new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const av = m.author_avatar || 'data:image/svg+xml,<svg xmlns="http://w3.org" viewBox="0 0 40 40"><rect width="40" height="40" fill="%23c94f68"/><text x="50%" y="55%" fill="white" font-size="18" text-anchor="middle" dominant-baseline="middle">' + encodeURIComponent((m.author_name||'U')[0]) + '</text></svg>';
                return `<article class="moment-card"><div class="moment-header"><img src="${av}" alt=""><div><strong>${m.author_name}</strong><small>${timeStr}</small></div></div>${m.caption ? `<p class="moment-caption">${m.caption}</p>` : ''}${m.photo_url ? `<img class="moment-image" src="${m.photo_url}" alt="Moment">` : ''}<div class="moment-actions"><button type="button" class="moment-act-btn" onclick="likeRealMoment('${m.id}', ${m.likes_count || 0})">♥ ${m.likes_count || 0}</button><button type="button" class="moment-act-btn" onclick="document.getElementById('m-comm-${m.id}')?.focus()">💬 ${comms.length}</button><button type="button" class="moment-act-btn" onclick="shareRealMoment('${m.id}')">🔗 Share</button></div><div class="moment-comments">${comms.map(c => `<div class="moment-comment"><strong>${c.user}:</strong> ${c.text}</div>`).join('')}<div class="moment-comment-form"><input type="text" id="m-comm-${m.id}" placeholder="Write a real comment..." onkeydown="if(event.key==='Enter')commentRealMoment('${m.id}')"><button type="button" onclick="commentRealMoment('${m.id}')">Send</button></div></div></article>`;
            }).join('');
        } catch (err) { container.innerHTML = `<div class="empty-state">Could not load moments: ${err.message}</div>`; }
    };

    window.likeRealMoment = async function(id, currentLikes) { const db = await getSupa(); await db.from('sb_moments').update({ likes_count: currentLikes + 1 }).eq('id', id); renderMoments(); };
    window.commentRealMoment = async function(id) {
        const inp = document.getElementById('m-comm-' + id);
        const text = (inp ? inp.value : '').trim();
        if (!text) return;
        let db, me; try { db = await getSupa(); me = await getMe(db); } catch (e) { stage.innerHTML = `<div class="lit-active-box"><div class="lit-top-row"><button type="button" class="chat-back" onclick="closeLitFeature()">← Back</button></div><p style="color:#b22c43;">${e.message}</p></div>`; return; }
        const { data } = await db.from('sb_moments').select('comments').eq('id', id).single();
        const comms = Array.isArray(data?.comments) ? data.comments : [];
        comms.push({ user: me.name, text });
        await db.from('sb_moments').update({ comments: comms }).eq('id', id);
        renderMoments();
    };
    window.shareRealMoment = function(id) {
        const url = window.location.origin + '/?moment=' + id;
        const txt = 'Join me on SoulBond! Check out this post: ' + url;
        if (navigator.share) navigator.share({ title: 'SoulBond', text: txt, url }).catch(() => {});
        else if (navigator.clipboard) { navigator.clipboard.writeText(txt); alert('Link copied! Share it on WhatsApp/Telegram to invite real friends.'); }
    };
    window.loadRealPartyRooms = async function() {
        const listEl = document.getElementById('real-party-rooms-list');
        if (!listEl) return;
        try {
            const db = await getSupa();
            const { data: rooms, error } = await db.from('sb_party_rooms').select('*').order('created_at', { ascending: false }).limit(20);
            if (error) throw error;
            if (!rooms || !rooms.length) {
                listEl.innerHTML = '<div style="text-align:center;padding:12px;color:#756c7c;font-size:0.85rem;">No live rooms right now. Click <strong>+ Create Room</strong> to start the first live group!</div>';
                return;
            }
            listEl.innerHTML = rooms.map(r => `<div class="party-room-item" onclick="joinRealPartyRoom('${r.id}', '${r.title.replace(/'/g, "\\'")}', '${r.host_name.replace(/'/g, "\\'")}')"><div><strong>${r.title}</strong><small>👑 Host: ${r.host_name} • ${r.topic}</small></div><span class="party-join-pill">Join Live</span></div>`).join('');
        } catch (err) { listEl.innerHTML = '<small style="color:#b22c43;">' + (err.message || 'Error loading rooms') + '</small>'; }
    };

    window.openCreateRoomModal = async function() {
        const title = prompt('Enter your Party Room name (e.g., Phnom Penh Night Hangout):');
        if (!title || !title.trim()) return;
        const topic = prompt('Room topic (e.g., Music, Making Friends, Deep Talks):') || 'Live Hangout';
        try {
            let db, me; try { db = await getSupa(); me = await getMe(db); } catch (e) { stage.innerHTML = `<div class="lit-active-box"><div class="lit-top-row"><button type="button" class="chat-back" onclick="closeLitFeature()">← Back</button></div><p style="color:#b22c43;">${e.message}</p></div>`; return; }
            const { data, error } = await db.from('sb_party_rooms').insert({ title: title.trim(), topic: topic.trim(), host_name: me.name, host_id: me.id }).select().single();
            if (error) throw error;
            await loadRealPartyRooms();
            if (data) joinRealPartyRoom(data.id, data.title, data.host_name);
        } catch (err) { alert('Could not create room: ' + err.message); }
    };

    async function pollRoomMessages(roomKey, logId) {
        let db, me; try { db = await getSupa(); me = await getMe(db); } catch (e) { stage.innerHTML = `<div class="lit-active-box"><div class="lit-top-row"><button type="button" class="chat-back" onclick="closeLitFeature()">← Back</button></div><p style="color:#b22c43;">${e.message}</p></div>`; return; }
        const { data: msgs } = await db.from('sb_live_messages').select('*').eq('room_key', roomKey).order('created_at', { ascending: true }).limit(50);
        const log = document.getElementById(logId);
        if (!log || !msgs) return;
        if (!msgs.length) { log.innerHTML = '<div class="lit-system-msg">Room is live! Say hello to everyone 👋</div>'; return; }
        log.innerHTML = msgs.map(m => `<div class="lit-msg ${m.sender_id === me.id ? 'outgoing' : 'incoming'}"><strong>${m.sender_id === me.id ? 'You' : m.sender_name}:</strong> ${m.content}</div>`).join('');
        log.scrollTop = log.scrollHeight;
    }

    window.joinRealPartyRoom = async function(roomId, title, hostName) {
        closeLitFeature();
        const stage = document.getElementById('litmatch-stage'); const hub = document.getElementById('litmatch-hub'); const disc = document.getElementById('discovery-card');
        if (!stage) return; if (hub) hub.hidden = true; if (disc) disc.hidden = true; stage.hidden = false;
        const roomKey = 'party_' + roomId;
        stage.innerHTML = `<div class="lit-active-box"><div class="lit-top-row"><button type="button" class="chat-back" onclick="closeLitFeature()">← Leave Room</button><span class="lit-badge">REAL LIVE ROOM</span></div><h3 style="margin-bottom:4px;">${title}</h3><small style="color:#756c7c;display:block;margin-bottom:12px;">👑 Hosted by ${hostName}</small><div class="lit-chat-log" id="real-party-log">Loading messages...</div><div class="party-gift-bar"><button type="button" class="gift-btn" onclick="sendRealLiveMsg('${roomKey}', 'real-party-log', 'Sent a 🌹 Rose!')">🌹 Rose</button><button type="button" class="gift-btn" onclick="sendRealLiveMsg('${roomKey}', 'real-party-log', 'Sent a ☕ Coffee!')">☕ Coffee</button><button type="button" class="gift-btn" onclick="sendRealLiveMsg('${roomKey}', 'real-party-log', 'Sent a 💎 Diamond!')">💎 Diamond</button></div><div class="lit-chat-input"><input type="text" id="real-party-inp" placeholder="Write a live message..." onkeydown="if(event.key==='Enter')sendRealLiveMsg('${roomKey}', 'real-party-log')"><button type="button" onclick="sendRealLiveMsg('${roomKey}', 'real-party-log')">Send</button></div></div>`;
        await pollRoomMessages(roomKey, 'real-party-log');
        pollTimer = setInterval(() => pollRoomMessages(roomKey, 'real-party-log'), 2500);
    };

    window.sendRealLiveMsg = async function(roomKey, logId, presetText) {
        const inp = document.getElementById(logId === 'real-party-log' ? 'real-party-inp' : 'real-soul-inp');
        const text = presetText || (inp ? inp.value : '').trim();
        if (!text) return; if (inp && !presetText) inp.value = '';
        let db, me; try { db = await getSupa(); me = await getMe(db); } catch (e) { stage.innerHTML = `<div class="lit-active-box"><div class="lit-top-row"><button type="button" class="chat-back" onclick="closeLitFeature()">← Back</button></div><p style="color:#b22c43;">${e.message}</p></div>`; return; }
        await db.from('sb_live_messages').insert({ room_key: roomKey, sender_name: me.name, sender_id: me.id, content: text });
        await pollRoomMessages(roomKey, logId);
    };

    window.openLitFeature = async function(type) {
        closeLitFeature();
        const stage = document.getElementById('litmatch-stage'); const hub = document.getElementById('litmatch-hub'); const disc = document.getElementById('discovery-card');
        if (!stage) return; if (hub) hub.hidden = true; if (disc) disc.hidden = true; stage.hidden = false;
        let db, me; try { db = await getSupa(); me = await getMe(db); } catch (e) { stage.innerHTML = `<div class="lit-active-box"><div class="lit-top-row"><button type="button" class="chat-back" onclick="closeLitFeature()">← Back</button></div><p style="color:#b22c43;">${e.message}</p></div>`; return; }
        stage.innerHTML = `<div class="lit-active-box voice-stage"><div class="lit-top-row"><button type="button" class="chat-back" onclick="closeLitFeature()">← Cancel</button><span class="lit-badge">REAL MATCHMAKING</span></div><div class="voice-pulse-ring">${type === 'voice' ? '🎙️' : '⚡'}</div><h3>Searching for a real online person...</h3><p>No fake bots. Waiting for another real member to press ${type === 'voice' ? 'Voice Game' : 'Soul Game'}.</p></div>`;

        const twoMinsAgo = new Date(Date.now() - 120000).toISOString();
        const { data: waiting } = await db.from('sb_soul_queue').select('*').eq('status', 'waiting').neq('user_id', me.id).gte('updated_at', twoMinsAgo).limit(1);
        if (waiting && waiting.length > 0) {
            const partner = waiting[0];
            const roomKey = 'soul_' + [me.id, partner.user_id].sort().join('_');
            await db.from('sb_soul_queue').update({ status: 'matched', room_key: roomKey }).eq('user_id', partner.user_id);
            await db.from('sb_soul_queue').upsert({ user_id: me.id, user_name: me.name, status: 'matched', room_key: roomKey, updated_at: new Date().toISOString() });
            startRealSoulChat(roomKey, partner.user_name, type);
        } else {
            await db.from('sb_soul_queue').upsert({ user_id: me.id, user_name: me.name, status: 'waiting', room_key: null, updated_at: new Date().toISOString() });
            pollTimer = setInterval(async () => {
                const { data: myRow } = await db.from('sb_soul_queue').select('*').eq('user_id', me.id).single();
                if (myRow && myRow.status === 'matched' && myRow.room_key) { clearInterval(pollTimer); startRealSoulChat(myRow.room_key, 'Real Member', type); }
                else { await db.from('sb_soul_queue').update({ updated_at: new Date().toISOString() }).eq('user_id', me.id); }
            }, 2500);
        }
    };

    function startRealSoulChat(roomKey, partnerName, type) {
        const stage = document.getElementById('litmatch-stage'); if (!stage) return;
        let sec = type === 'voice' ? 420 : 120;
        stage.innerHTML = `<div class="lit-active-box"><div class="lit-top-row"><button type="button" class="chat-back" onclick="closeLitFeature()">← Exit</button><span class="lit-timer" id="real-soul-timer">02:00</span></div><div class="soul-match-banner">⚡ Connected with <strong>${partnerName}</strong> (100% Real User)</div><div class="lit-chat-log" id="real-soul-log">Loading chat...</div><div class="lit-chat-input"><input type="text" id="real-soul-inp" placeholder="Say hi to ${partnerName}..." onkeydown="if(event.key==='Enter')sendRealLiveMsg('${roomKey}', 'real-soul-log')"><button type="button" onclick="sendRealLiveMsg('${roomKey}', 'real-soul-log')">Send</button></div></div>`;
        pollRoomMessages(roomKey, 'real-soul-log');
        pollTimer = setInterval(() => pollRoomMessages(roomKey, 'real-soul-log'), 2000);
        countdownTimer = setInterval(() => {
            sec--; const el = document.getElementById('real-soul-timer');
            if (!el) return clearInterval(countdownTimer);
            el.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
            if (sec <= 0) clearInterval(countdownTimer);
        }, 1000);
    }

    window.closeLitFeature = function() {
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
        if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
        const stage = document.getElementById('litmatch-stage'); const hub = document.getElementById('litmatch-hub'); const disc = document.getElementById('discovery-card');
        if (stage) { stage.hidden = true; stage.innerHTML = ''; } if (hub) hub.hidden = false; if (disc) disc.hidden = false;
        loadRealPartyRooms();
    };

    setTimeout(() => { loadRealPartyRooms(); renderMoments(); }, 600);
})();
/* === EXACT RELOAD TAB RESTORE + REAL KYC UPLOAD === */
(function() {
    const TAB_KEY = 'soulbond_persist_tab_v3';
    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tab]');
        if (b && b.dataset.tab) try { localStorage.setItem(TAB_KEY, b.dataset.tab); } catch (err) {}
    });
    const obs = new MutationObserver(() => {
        if (document.body.classList.contains('member-view')) {
            obs.disconnect();
            const saved = localStorage.getItem(TAB_KEY);
            if (saved && saved !== 'discover') {
                setTimeout(() => {
                    const btn = document.querySelector(`[data-tab="${saved}"]`);
                    if (btn) btn.click();
                }, 150);
            }
        }
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    function fileToBase64(file) {
        return new Promise((res, rej) => {
            const r = new FileReader();
            r.onload = () => res(r.result);
            r.onerror = rej;
            r.readAsDataURL(file);
        });
    }

    window.submitRealVerification = async function() {
        const docInp = document.getElementById('kyc-doc-file');
        const selInp = document.getElementById('kyc-selfie-file');
        const idType = document.getElementById('kyc-id-type')?.value || 'National ID';
        const stEl = document.getElementById('kyc-upload-status');
        const btn = document.getElementById('submit-kyc-btn');
        if (!docInp?.files[0] || !selInp?.files[0]) {
            if (stEl) stEl.innerHTML = '<div class="error">Please select both ID Document and Live Selfie photo.</div>';
            return;
        }
        btn.disabled = true; btn.textContent = 'Uploading to Admin...';
        try {
            const db = await client();
            const { data: uData } = await db.auth.getUser();
            const user = uData?.user;
            const doc64 = await fileToBase64(docInp.files[0]);
            const sel64 = await fileToBase64(selInp.files[0]);
            const uName = (document.querySelector('.profile-summary h2')?.textContent || user?.email || 'Member').trim();
            const { error } = await db.from('sb_verification_requests').insert({
                user_id: user.id, user_name: uName, id_type: idType, id_document_url: doc64, selfie_url: sel64, status: 'pending'
            });
            if (error) throw error;
            if (stEl) stEl.innerHTML = '<div class="success">✓ Documents & Selfie sent to Admin for review!</div>';
        } catch (err) {
            if (stEl) stEl.innerHTML = `<div class="error">${err.message}</div>`;
        } finally {
            btn.disabled = false; btn.textContent = 'Submit Documents to Admin';
        }
    };
})();
/* === UPGRADED EDIT PROFILE: CURRENT PHOTO PREVIEW, SUBPAGE MODE & ANTI-SPAM === */
(function upgradeEditProfile() {
    const editBtn = document.getElementById('edit-profile');
    const cancelBtn = document.getElementById('profile-cancel');
    const profileSec = document.getElementById('dash-profile');
    const form = document.getElementById('profile-form');

    if (editBtn && profileSec) {
        editBtn.addEventListener('click', () => {
            profileSec.classList.add('editing-subpage');
            const currentAvatar = document.querySelector('#dashboard-profile img')?.src;
            const prev = document.getElementById('photo-preview');
            if (prev && currentAvatar && !currentAvatar.endsWith('/')) {
                prev.src = currentAvatar;
                prev.hidden = false;
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (cancelBtn && profileSec) {
        cancelBtn.addEventListener('click', () => {
            profileSec.classList.remove('editing-subpage');
        });
    }

    if (form && profileSec) {
        form.addEventListener('submit', (e) => {
            const nameInp = document.getElementById('profile-name');
            const val = (nameInp ? nameInp.value : '').trim();
            if (/(https?:\/\/|www\.|t\.me\/|\.com|\.net|\.org|telegram|whatsapp)/i.test(val)) {
                e.preventDefault();
                e.stopImmediatePropagation();
                alert('Links or website addresses are not allowed in your Full Name.');
                return false;
            }
            setTimeout(() => profileSec.classList.remove('editing-subpage'), 800);
        }, true);
    }
})();
/* === FORCE FULL SUB-PAGE ON PROFILE MENU CLICK (NO DROPDOWN) === */
(function forceProfileFullSubPages() {
    document.addEventListener('click', (e) => {
        const summary = e.target.closest('#dash-profile details.profile-menu-item > summary');
        if (!summary) return;
        e.preventDefault();
        e.stopImmediatePropagation();

        const details = summary.parentElement;
        const profileSec = document.getElementById('dash-profile');
        if (!profileSec) return;

        profileSec.querySelectorAll('details.profile-menu-item').forEach(d => d.removeAttribute('open'));
        details.setAttribute('open', 'true');
        profileSec.classList.add('subpage-active');

        const body = details.querySelector('.profile-menu-body');
        if (body && !body.querySelector('.subpage-back-btn')) {
            const backBtn = document.createElement('button');
            backBtn.type = 'button';
            backBtn.className = 'chat-back subpage-back-btn';
            backBtn.style.cssText = 'display:block;margin-bottom:14px;';
            backBtn.textContent = '← Back to Profile';
            backBtn.onclick = (ev) => {
                ev.stopPropagation();
                details.removeAttribute('open');
                profileSec.classList.remove('subpage-active');
            };
            const titleEl = document.createElement('h2');
            titleEl.className = 'subpage-title';
            titleEl.textContent = summary.querySelector('span:nth-child(2)')?.textContent || '';
            body.prepend(backBtn, titleEl);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, true);
})();
/* === REAL FRONT CAMERA LIVE SELFIE CAPTURE === */
(function initLiveSelfieCamera() {
    let mediaStream = null;
    window._capturedSelfieBase64 = '';

    window.startLiveSelfieCamera = async function() {
        const video = document.getElementById('kyc-video');
        const preview = document.getElementById('kyc-selfie-preview');
        const startBtn = document.getElementById('start-cam-btn');
        const snapBtn = document.getElementById('snap-cam-btn');
        const retakeBtn = document.getElementById('retake-cam-btn');
        try {
            if (mediaStream) { mediaStream.getTracks().forEach(t => t.stop()); }
            mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
            window._capturedSelfieBase64 = '';
            if (preview) preview.style.display = 'none';
            if (retakeBtn) retakeBtn.style.display = 'none';
            if (startBtn) startBtn.style.display = 'none';
            if (video) { video.srcObject = mediaStream; video.style.display = 'block'; }
            if (snapBtn) snapBtn.style.display = 'inline-block';
        } catch (err) {
            alert('Camera access denied or unavailable: ' + err.message);
        }
    };

    window.captureLiveSelfie = function() {
        const video = document.getElementById('kyc-video');
        const preview = document.getElementById('kyc-selfie-preview');
        const snapBtn = document.getElementById('snap-cam-btn');
        const retakeBtn = document.getElementById('retake-cam-btn');
        if (!video || !video.videoWidth) return;

        const canvas = document.createElement('canvas');
        canvas.width = 480;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');
        const size = Math.min(video.videoWidth, video.videoHeight);
        const sx = (video.videoWidth - size) / 2;
        const sy = (video.videoHeight - size) / 2;
        ctx.translate(480, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, sx, sy, size, size, 0, 0, 480, 480);

        window._capturedSelfieBase64 = canvas.toDataURL('image/jpeg', 0.85);
        if (mediaStream) { mediaStream.getTracks().forEach(t => t.stop()); mediaStream = null; }
        video.style.display = 'none';
        if (snapBtn) snapBtn.style.display = 'none';
        if (preview) { preview.src = window._capturedSelfieBase64; preview.style.display = 'block'; }
        if (retakeBtn) retakeBtn.style.display = 'inline-block';
    };

    const origSubmit = window.submitRealVerification;
    window.submitRealVerification = async function() {
        const docInp = document.getElementById('kyc-doc-file');
        const idType = document.getElementById('kyc-id-type')?.value || 'National ID';
        const stEl = document.getElementById('kyc-upload-status');
        const btn = document.getElementById('submit-kyc-btn');
        if (!docInp?.files[0] || !window._capturedSelfieBase64) {
            if (stEl) stEl.innerHTML = '<div class="error">Please upload ID Document AND capture a Live Selfie using the camera.</div>';
            return;
        }
        btn.disabled = true; btn.textContent = 'Uploading to Admin...';
        try {
            const db = await window.getSbClient();
            const { data: uData } = await db.auth.getUser();
            const user = uData?.user;
            const doc64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(docInp.files[0]); });
            const uName = (document.querySelector('.profile-summary h2')?.textContent || user?.email || 'Member').trim();
            const { error } = await db.from('sb_verification_requests').insert({
                user_id: user.id, user_name: uName, id_type: idType, id_document_url: doc64, selfie_url: window._capturedSelfieBase64, status: 'pending'
            });
            if (!error) {
                try { await db.rpc('sb_request_verification'); } catch (e) {}
                try { await db.from('sb_account_requests').insert({ user_id: user.id, kind: 'verification', status: 'pending' }); } catch (e) {}
            }
            if (!error) {
                try { await db.rpc('sb_request_verification'); } catch (e) {}
                try { await db.from('sb_account_requests').insert({ user_id: user.id, kind: 'verification', status: 'pending' }); } catch (e) {}
            }
            if (error) throw error;
            if (stEl) stEl.innerHTML = '<div class="success">✓ ID Document & Live Camera Selfie sent to Admin!</div>';
        } catch (err) {
            if (stEl) stEl.innerHTML = `<div class="error">${err.message}</div>`;
        } finally {
            btn.disabled = false; btn.textContent = 'Submit Documents to Admin';
        }
    };
})();

/* === SMART VERIFICATION STATUS & BLUE VERIFIED TICK === */
(function initSmartVerificationAndTick() {
    async function syncVerificationState() {
        try {
            const db = typeof window.getSbClient === 'function' ? await window.getSbClient() : null;
            if (!db) return;
            const { data: uData } = await db.auth.getUser();
            const uid = uData?.user?.id;
            if (!uid) return;

            const [verProf, accReq, kycReq] = await Promise.all([
                db.from('sb_verified_profiles').select('id').eq('id', uid).maybeSingle(),
                db.from('sb_account_requests').select('status').eq('user_id', uid).eq('kind', 'verification').order('created_at', { ascending: false }).limit(1),
                db.from('sb_verification_requests').select('status').eq('user_id', uid).order('created_at', { ascending: false }).limit(1)
            ]);

            const isApproved = Boolean(verProf?.data) || (accReq?.data?.[0]?.status === 'approved') || (kycReq?.data?.[0]?.status === 'approved');
            const isPending = !isApproved && ((accReq?.data?.[0]?.status === 'pending') || (kycReq?.data?.[0]?.status === 'pending'));

            // 1. Blue Tick lagayein agar Admin ne Approve kiya hai
            if (isApproved) {
                const h2 = document.querySelector('#dashboard-profile h2, .profile-summary h2');
                if (h2 && !h2.querySelector('.blue-verified-tick')) {
                    const tick = document.createElement('span');
                    tick.className = 'blue-verified-tick';
                    tick.title = 'Verified Profile';
                    tick.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-3px;margin-left:6px;"><circle cx="12" cy="12" r="10" fill="#1d9bf0"/><path d="M9 12.2l2 2 4.5-4.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                    h2.appendChild(tick);
                }
            }

            // 2. Verification Sub-page par form hide karke status dikhayein
            const kycBox = document.querySelector('.kyc-upload-box');
            const oldGetVerBtn = document.getElementById('request-verification') || document.querySelector('#dash-profile details.profile-menu-item button:last-of-type');
            if (kycBox) {
                const parentBody = kycBox.parentElement;
                let banner = parentBody.querySelector('.kyc-state-banner');
                if (isApproved || isPending) {
                    kycBox.style.display = 'none';
                    if (oldGetVerBtn && oldGetVerBtn.textContent.includes('Get verified')) oldGetVerBtn.style.display = 'none';
                    if (!banner) {
                        banner = document.createElement('div');
                        banner.className = 'kyc-state-banner';
                        kycBox.before(banner);
                    }
                    banner.innerHTML = isApproved
                        ? '<div class="success" style="padding:16px;border-radius:14px;font-weight:700;">✅ Profile Verified! Your Blue Tick is now active on your profile.</div>'
                        : '<div class="success" style="padding:16px;border-radius:14px;font-weight:700;background:#fff8e6;color:#9a6700;">⏳ Verification Under Review — Your ID Document & Live Selfie have been submitted to Admin.</div>';
                }
            }
        } catch (e) {}
    }

    setInterval(syncVerificationState, 1500);
    setTimeout(syncVerificationState, 300);
})();
/* === SOULBOND WALLET, $10 GIFT SPLIT ($4 ADMIN / $1 CASHBACK / $5 CREATOR) & $10 PAYOUT === */
(function initSoulBondWalletAndGifts() {
  async function getDb() {
    return typeof window.getSbClient === 'function' ? await window.getSbClient() : null;
  }

  async function ensureWallet(db, uid) {
    let { data } = await db.from('wallets').select('soul_coins, withdrawable_usd').eq('user_id', uid).maybeSingle();
    if (!data) {
      const ins = await db.from('wallets').insert({ user_id: uid, soul_coins: 1000, withdrawable_usd: 0 }).select('soul_coins, withdrawable_usd').single();
      data = ins.data;
    }
    return data || { soul_coins: 0, withdrawable_usd: 0 };
  }

  function injectWalletUI() {
    const profileSection = document.querySelector('#dashboard-profile');
    if (!profileSection || document.getElementById('sb-creator-wallet-box')) return;

    const box = document.createElement('div');
    box.id = 'sb-creator-wallet-box';
    box.style.cssText = 'margin:18px 0;padding:18px;border-radius:14px;background:linear-gradient(135deg,#fff9eb,#f0fdf4);border:1px solid #d1fae5;box-shadow:0 4px 14px rgba(0,0,0,0.05);';
    box.innerHTML = `
      <h3 style="margin:0 0 10px;font-size:18px;color:#111827;">💰 SoulBond Wallet & Creator Earnings</h3>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
        <div style="flex:1;min-width:130px;padding:12px;background:#fff;border-radius:10px;border:1px solid #fde68a;">
          <div style="font-size:12px;color:#6b7280;">Gift Coins (100 = $1)</div>
          <div id="sb-wallet-coins" style="font-size:22px;font-weight:700;color:#d97706;">Loading...</div>
          <div style="font-size:11px;color:#9ca3af;">10% cashback on every gift!</div>
        </div>
        <div style="flex:1;min-width:130px;padding:12px;background:#fff;border-radius:10px;border:1px solid #a7f3d0;">
          <div style="font-size:12px;color:#6b7280;">Creator Balance (USD)</div>
          <div id="sb-wallet-usd" style="font-size:22px;font-weight:700;color:#059669;">$0.00</div>
          <div style="font-size:11px;color:#9ca3af;">50% creator share ($10 min withdraw)</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <select id="sb-payout-method" style="padding:10px;border-radius:8px;border:1px solid #d1d5db;background:#fff;">
          <option value="Payoneer">Payoneer</option>
          <option value="Wise">Wise</option>
          <option value="USDT (TRC20)">USDT (TRC20)</option>
        </select>
        <input id="sb-payout-details" type="text" placeholder="Payoneer/Wise Email or USDT Address" style="flex:1;min-width:180px;padding:10px;border-radius:8px;border:1px solid #d1d5db;" />
        <button id="sb-withdraw-btn" type="button" style="padding:10px 16px;border-radius:8px;border:none;background:#059669;color:#fff;font-weight:600;cursor:pointer;">Withdraw ($10 Min)</button>
      </div>
      <div id="sb-wallet-status" style="margin-top:8px;font-size:13px;"></div>
    `;

    profileSection.insertBefore(box, profileSection.children[2] || null);

    document.getElementById('sb-withdraw-btn').addEventListener('click', async () => {
      const st = document.getElementById('sb-wallet-status');
      const method = document.getElementById('sb-payout-method').value;
      const details = document.getElementById('sb-payout-details').value.trim();
      try {
        const db = await getDb();
        const { data: uData } = await db.auth.getUser();
        const uid = uData?.user?.id;
        if (!uid) return;
        const w = await ensureWallet(db, uid);
        const bal = Number(w.withdrawable_usd || 0);
        if (bal < 10) {
          st.innerHTML = '<span style="color:#dc2626;">Minimum $10.00 balance required to withdraw.</span>';
          return;
        }
        if (!details) {
          st.innerHTML = '<span style="color:#dc2626;">Please enter your payment email or wallet address.</span>';
          return;
        }
        const { error } = await db.from('payout_requests').insert({
          user_id: uid, amount_usd: bal, payout_method: method, payout_details: details
        });
        if (error) throw error;
        st.innerHTML = `<span style="color:#059669;">✓ $${bal.toFixed(2)} withdrawal request sent via ${method}!</span>`;
        document.getElementById('sb-payout-details').value = '';
      } catch (e) {
        st.innerHTML = `<span style="color:#dc2626;">${e.message}</span>`;
      }
    });
  }

  function injectChatGiftButton() {
    const chatHeader = document.querySelector('#dashboard-chat h2, #chat-container h3, #chat-title');
    if (!chatHeader || document.getElementById('sb-send-gift-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'sb-send-gift-btn';
    btn.type = 'button';
    btn.textContent = '🎁 Send $10 Gift';
    btn.style.cssText = 'margin-left:10px;padding:6px 12px;border-radius:20px;border:none;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;font-size:13px;font-weight:700;cursor:pointer;';
    chatHeader.parentNode.insertBefore(btn, chatHeader.nextSibling);

    btn.addEventListener('click', async () => {
      try {
        const db = await getDb();
        const { data: uData } = await db.auth.getUser();
        const senderId = uData?.user?.id;
        const receiverId = window._activeChatUserId || document.querySelector('[data-chat-user-id]')?.getAttribute('data-chat-user-id');
        if (!senderId) { alert('Please sign in first.'); return; }
        if (!receiverId) { alert('Open a match conversation first to send a gift!'); return; }

        btn.disabled = true;
        btn.textContent = 'Sending...';
        const { data, error } = await db.rpc('send_gift_auto_split', {
          p_sender_id: senderId, p_receiver_id: receiverId, p_coins_spent: 1000
        });
        if (error) throw error;
        if (data?.success) {
          alert('🎁 $10 Gift Sent!\n\n• You got 100 Cashback Coins ($1) back!\n• Creator earned $5.00!');
          refreshWallet();
        } else {
          alert(data?.message || 'Insufficient coins (Need 1,000 Coins = $10)');
        }
      } catch (e) {
        alert('Gift error: ' + e.message);
      } finally {
        btn.disabled = false;
        btn.textContent = '🎁 Send $10 Gift';
      }
    });
  }

  async function refreshWallet() {
    try {
      const db = await getDb();
      if (!db) return;
      const { data: uData } = await db.auth.getUser();
      const uid = uData?.user?.id;
      if (!uid) return;
      const w = await ensureWallet(db, uid);
      const cEl = document.getElementById('sb-wallet-coins');
      const uEl = document.getElementById('sb-wallet-usd');
      if (cEl) cEl.textContent = `${w.soul_coins} Coins`;
      if (uEl) uEl.textContent = `$${Number(w.withdrawable_usd || 0).toFixed(2)}`;
    } catch (e) {}
  }

  setInterval(() => {
    injectWalletUI();
    injectChatGiftButton();
  }, 1500);
  setTimeout(refreshWallet, 2000);
})();
