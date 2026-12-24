# dsh-hs-classify

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन केवल-पठन स्थानीय प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,199** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-hs-classify); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-hs-classify` कस्टम्स ब्रोकर और टैरिफ वर्गीकरण विशेषज्ञों के लिए एक ऑफ़लाइन, केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML HS वर्गीकरण रजिस्टर (हेडर टैरिफ संस्करण और प्रति आइटम एक पंक्ति) पढ़ता है और 10-अंकीय HS कोड प्रारूप, अध्याय/शीर्षक/उपशीर्षक उपसर्ग पदानुक्रम, वर्गीकरण आधार उपस्थिति, हेडर टैरिफ संस्करण, अद्वितीय आइटम संख्या और टेम्पलेट प्लेसहोल्डर के लिए `rules/hs-classify.yaml` (`HC-001`–`HC-006`) से जाँच करता है।

![dsh-hs-classify tool card screenshot](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## त्वरित आरंभ

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

2. इसे अपने प्रोफ़ाइल पैच में सक्षम करें (डिफ़ॉल्ट रूप से `rules/hs-classify.yaml` का उपयोग होता है):

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. पंजीकरण सत्यापित करें और बंडल किया गया नमूना चलाएँ (`lib/` बनाने के लिए पहले `pnpm run build` चलाएँ):

```sh
dsh --profile <name> --dump-config | grep 'dsh-hs-classify'
node samples/quickstart/run.mjs
```

अपेक्षित आउटपुट सारांश: `hs_classify: 2 issue(s) — error 0, warn 2, info 0` और `skipped: 0` (`samples/quickstart/expected/result.json` के अनुसार)। अनइंस्टॉल करने के लिए `dsh plugin --profile <name> remove dsh-hs-classify` चलाएँ।

## मुख्य क्षमताएँ

- **कोड और पदानुक्रम संगति के लिए छह नियम**: 10-अंकीय HS कोड प्रारूप (`HC-001`), अध्याय/शीर्षक/उपशीर्षक (2/4/6-अंक) उपसर्ग पदानुक्रम (`HC-002`), वर्गीकरण आधार उपस्थिति (`HC-003`), हेडर टैरिफ संस्करण (`HC-004`), अद्वितीय आइटम संख्या (`HC-005`) और प्लेसहोल्डर शब्द (`HC-006`) की जाँच करता है।
- **लचीले हेडर और आंशिक निर्यात**: स्पेस, अंडरस्कोर और हाइफ़न को अनदेखा करते हुए केस-इनसेंसिटिव कॉलम मिलान करता है और गायब कॉलम पर क्रैश किए बिना मूल रजिस्टर कॉलम नाम सुरक्षित रखता है।
- **स्पष्ट स्किप और उद्धरण गार्ड**: `HC-003` स्टेट काउंसिल डिक्री सं. 392 का शब्दशः हवाला देता है; शेष पाँच नियम अनबंडल्ड वैधानिक पाठ की सीमा स्पष्ट करते हैं और गंभीरता को `warn` तक सीमित रखते हैं।
- **केवल-पठन स्थानीय निष्पादन**: स्रोत फ़ाइलों को कभी नहीं बदलता, कोई नेटवर्क या मॉडल कॉल नहीं करता, और संरचित `issues`, `skipped`, `clean`, `execution` तथा पार्स `warnings` लौटाता है।

## कार्यप्रणाली

यह प्लगइन हेडर मेटाडेटा और आइटम पंक्तियों को पार्स करता है, `rules/hs-classify.yaml` के विरुद्ध 2 / 4 / 6 / 10-अंक उपसर्ग सीढ़ी की जाँच करता है, परिणामों को `issues[]` व `skipped[]` में बाँटता है और `buildView()` के माध्यम से Markdown/JSON आउटपुट रेंडर करता है।

![dsh-hs-classify hierarchy and flow](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `hs_classify` (`file` पथ या इनलाइन `material` JSON/YAML स्वीकार करता है; पूर्ण पैरामीटर और नियम संदर्भ [docs/configuration.md](docs/configuration.md) में हैं)।
- **UI**: अतिरिक्त क्लाइंट स्लॉट या स्लैश कमांड के बिना सीधे DSH होस्ट टूल कार्ड के माध्यम से रेंडर होता है।

## कॉन्फ़िगरेशन

प्लगइन-स्तरीय कुंजियों में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` और `timeoutMs` शामिल हैं; नियम-स्तरीय विकल्प `HC-001` के `pattern`, `HC-002` के `components`, `HC-004` के हेडर `fields` और `HC-006` के `terms` को अनुकूलित करते हैं। [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: Review under local customs procedure
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: पूर्णतः स्थानीय, केवल-पठन ESM प्लगइन (`network: false`, `writes: []`), जिसमें कोई आउटबाउंड ट्रैफ़िक, टेलीमेट्री या फ़ाइल लेखन नहीं है।
- **वर्गीकरण दायरा**: केवल संरचनात्मक उपसर्ग और प्रारूप संगति की जाँच करता है — टैरिफ अनुसूचियों, अध्याय टिप्पणियों, अग्रिम निर्णयों या उत्पाद की सटीक HS कोड उपयुक्तता की पुष्टि नहीं करता।
- **साक्ष्य सीमाएँ**: केवल `HC-003` `direct` चिह्नित है; अन्य पाँच नियम `warn`-सीमित संकेत हैं। वार्षिक टैरिफ अंक लंबाई बदलने पर YAML में `HC-001` का `pattern` अपडेट करें।

## संगतता

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` और `pnpm@11.7.0`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## एक्सटेंशन और उन्नत उपयोग

- **वार्षिक टैरिफ और हेडर अनुकूलन**: `HC-001` का `pattern` अपडेट करने, `HC-004` के `fields` में `declarant` जोड़ने या `HC-006` के `terms` बदलने के लिए `rules/hs-classify.yaml` कॉपी करें और `rulesFile` को कस्टम YAML पर इंगित करें।
- **केंद्रित पूर्व-जाँच**: बड़े ड्राफ़्ट वर्गीकरण बहीखातों पर तेज़ संरचनात्मक जाँच के लिए `onlyRules` का उपयोग करें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या खाली `issues` सूची का मतलब रजिस्टर में कोई दोष नहीं है?**
आवश्यक नहीं। हमेशा पहले `skipped` जाँचें — गायब कॉलम, पूरी तरह खाली कॉलम या बंद नियम `skipped` में दिखते हैं ताकि अनिष्पादित जाँचें पास न समझी जाएँ।

**यदि रजिस्टर में `basis` कॉलम नहीं हो तो क्या होगा?**
`HC-003` चुपचाप पास होने के बजाय खुद को `skipped` में दर्ज करके बताता है कि `basis` कॉलम अनुपस्थित है।

**क्या विभिन्न विनिर्देशों के लिए समान `itemNo` वाली दो पंक्तियाँ `HC-005` ट्रिगर करेंगी?**
हाँ। `HC-005` रजिस्टर के भीतर (स्पेस अनदेखा करके) अद्वितीय `itemNo` मानों की आवश्यकता रखता है; प्रत्येक लाइन आइटम को अलग संख्या दें।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

[PerryLink](https://github.com/PerryLink) DeepSeek Harness प्लगइन परिवार का हिस्सा, जो `dsh-customs-doc-check`, `dsh-export-ctl-check` और `dsh-lc-doc-check` के साथ जुड़ता है। सभी 99 प्लगइन [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` टाइप-चेकिंग, Vitest परीक्षण, उद्धरण गार्ड (`check:citations`), README सिंक जाँच, स्व-निहित सत्यापन और लॉकफ़ाइल जाँच चलाता है। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
