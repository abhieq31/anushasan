# IAST Transliterator Audit vs GRETIL (`bhagvg_u.htm`)

Generated deterministically by `scripts/build-gita.ts`. No mismatches are hidden.

## Summary

| Metric | Matches | Total | Percentage |
|---|---:|---:|---:|
| Strict match (all diacritics, punctuation/whitespace stripped) | 543 | 700 | 77.57% |
| Orthographic match (folding sandhi anusvāra/homorganic nasal spelling) | 582 | 700 | 83.14% |
| Strict-only differences (anusvāra / homorganic nasal / candrabindu spelling) | 39 | 700 | 5.57% |
| Substantive textual / transliteration differences | 118 | 700 | 16.86% |

Note: GRETIL uses a slightly different Sanskrit recension/spelling in places (e.g. speaker headers omitted or kept inline, `saṃjaya` vs `sañjaya`, sandhi variants, or `sa.wikisource.org` readings). Every single difference is listed below.

## Substantive Differences (118)

### 1.12 (GRETIL 1.12, sim=0.9943)
- **Ours:** `tasya saṃjanayanharṣaṃ kuruvṛddhaḥ pitāmahaḥ | / siṃhanādaṃ vinadyoccaiḥ śaṅkhaṃ dadhmau pratāpavān`
- **GRETIL:** `tasya sañjanayan harṣaṃ kuruvṛddhaḥ pitāmahaḥ siṃhanādaṃ vinadyocchaiḥ śaṅkhaṃ dadhmau pratāpavān`
- **Ours (ortho):** `tasyasanjanayanharṣankuruvṛddhaḥpitāmahaḥsinhanādanvinadyoccaiḥśankhandadhmaupratāpavān`
- **GRETIL (ortho):** `tasyasanjanayanharṣankuruvṛddhaḥpitāmahaḥsinhanādanvinadyocchaiḥśankhandadhmaupratāpavān`

### 1.14 (GRETIL 1.14, sim=0.9889)
- **Ours:** `tataḥ śvetairhayairyukte mahati syandane sthitau | / mādhavaḥ pāṇḍavaścaiva divyau śaṅkhau pradadhmatuḥ`
- **GRETIL:** `tataḥ śvetair hayair yukte mahati syandane sthitau mādhavaḥ pāṇḍavaś caiva divyau śaṅkhau pradaghmatuḥ`
- **Ours (ortho):** `tataḥśvetairhayairyuktemahatisyandanesthitaumādhavaḥpānḍavaścaivadivyauśankhaupradadhmatuḥ`
- **GRETIL (ortho):** `tataḥśvetairhayairyuktemahatisyandanesthitaumādhavaḥpānḍavaścaivadivyauśankhaupradaghmatuḥ`

### 1.16 (GRETIL 1.16, sim=0.9868)
- **Ours:** `anantavijayaṃ rājā kuntīputro yudhiṣṭhiraḥ | / nakulaḥ sahadevaśca sughoṣamaṇipuṣpakau`
- **GRETIL:** `anañtavijayaṃ rājā kuntīputro yudhiṣṭhiraḥ nakulaḥ sahadevaś ca sughoṣamaṇipuṣpakau`
- **Ours (ortho):** `anantavijayanrājākuntīputroyudhiṣṭhiraḥnakulaḥsahadevaścasughoṣamaṇipuṣpakau`
- **GRETIL (ortho):** `anañtavijayanrājākuntīputroyudhiṣṭhiraḥnakulaḥsahadevaścasughoṣamaṇipuṣpakau`

### 1.19 (GRETIL 1.19, sim=0.9811)
- **Ours:** `sa ghoṣo dhārtarāṣṭrāṇāṃ hṛdayāni vyadārayat | / nabhaśca pṛthivīṃ caiva tumulo vyanunādayan`
- **GRETIL:** `sa ghoṣo dhārtarāṣṭrāṇāṃ hṛdayāni vyadārayat nabhaś ca pṛthivīṃ caiva tumulobhyanunādayan`
- **Ours (ortho):** `saghoṣodhārtarāṣṭrāṇānhṛdayānivyadārayatnabhaścapṛthivīncaivatumulovyanunādayan`
- **GRETIL (ortho):** `saghoṣodhārtarāṣṭrāṇānhṛdayānivyadārayatnabhaścapṛthivīncaivatumulobhyanunādayan`

### 1.20 (GRETIL 1.20, sim=0.9944)
- **Ours:** `atha vyavasthitāndṛṣṭvā dhārtarāṣṭrānkapidhvajaḥ | / pravṛtte śastrasaṃpāte dhanurudyamya pāṇḍavaḥ`
- **GRETIL:** `atha vyavasthitān dṛṣṭvā dhārtarāṣṭrānḥ kapidhvajaḥ pravṛtte śastrasaṃpāte dhanur udyamya pāṇḍavaḥ`
- **Ours (ortho):** `athavyavasthitāndṛṣṭvādhārtarāṣṭrānkapidhvajaḥpravṛtteśastrasanpātedhanurudyamyapānḍavaḥ`
- **GRETIL (ortho):** `athavyavasthitāndṛṣṭvādhārtarāṣṭrānḥkapidhvajaḥpravṛtteśastrasanpātedhanurudyamyapānḍavaḥ`

### 1.21 (GRETIL 1.21, sim=0.9317)
- **Ours:** `hṛṣīkeśaṃ tadā vākyamidamāha mahīpate | / arjuna uvāca / senayorubhayormadhye rathaṃ sthāpaya me'cyuta`
- **GRETIL:** `hṛṣīkeśaṃ tadā vākyam idam āha mahīpate senayor ubhayor madhye rathaṃ sthāpaya mecyuta`
- **Ours (ortho):** `hṛṣīkeśantadāvākyamidamāhamahīpatearjunauvācasenayorubhayormadhyerathansthāpayamecyuta`
- **GRETIL (ortho):** `hṛṣīkeśantadāvākyamidamāhamahīpatesenayorubhayormadhyerathansthāpayamecyuta`

### 1.22 (GRETIL 1.22, sim=0.9875)
- **Ours:** `yāvadetānnirīkṣe'haṃ yoddhukāmānavasthitān | / kairmayā saha yoddhavyamasmin raṇasamudyame`
- **GRETIL:** `yāvad etān nirikṣehaṃ yoddhukāmān avasthitān kair mayā saha yoddhavyam asmin raṇasamudyame`
- **Ours (ortho):** `yāvadetānnirīkṣehanyoddhukāmānavasthitānkairmayāsahayoddhavyamasminraṇasamudyame`
- **GRETIL (ortho):** `yāvadetānnirikṣehanyoddhukāmānavasthitānkairmayāsahayoddhavyamasminraṇasamudyame`

### 1.24 (GRETIL 1.24, sim=0.9259)
- **Ours:** `sañjaya uvāca / evamukto hṛṣīkeśo guḍākeśena bhārata | / senayorubhayormadhye sthāpayitvā rathottamam`
- **GRETIL:** `evam ukto hṛṣīkeśo guḍākeśena bhārata senayor ubhayor madhye sthāpayitvā rathottamam`
- **Ours (ortho):** `sanjayauvācaevamuktohṛṣīkeśoguḍākeśenabhāratasenayorubhayormadhyesthāpayitvārathottamam`
- **GRETIL (ortho):** `evamuktohṛṣīkeśoguḍākeśenabhāratasenayorubhayormadhyesthāpayitvārathottamam`

### 1.26 (GRETIL 1.26, sim=0.9775)
- **Ours:** `tatrāpaśyatsthitānpārthaḥ pitṝnatha pitāmahān | / ācāryānmātulānbhrātṝnputrānpautrānsakhīṃstathā`
- **GRETIL:** `tatrāpaśyat sthitān pārthaḥ pitṛn atha pitāmahān ācāryān mātulān bhrātṛn putrān pautrān sakhīṃs tathā`
- **Ours (ortho):** `tatrāpaśyatsthitānpārthaḥpitṝnathapitāmahānācāryānmātulānbhrātṝnputrānpautrānsakhīnstathā`
- **GRETIL (ortho):** `tatrāpaśyatsthitānpārthaḥpitṛnathapitāmahānācāryānmātulānbhrātṛnputrānpautrānsakhīnstathā`

### 1.28 (GRETIL 1.28, sim=0.9349)
- **Ours:** `kṛpayā parayāviṣṭo viṣīdannidamabravīt | / arjuna uvāca / dṛṣṭvemaṃ svajanaṃ kṛṣṇa yuyutsuṃ samupasthitam`
- **GRETIL:** `kṛpayā parayāviṣṭo viṣīdann idamabravīt dṛṣṭvemaṃ svajanaṃ kṛṣṇa yuyutsuṃ samupasthitam`
- **Ours (ortho):** `kṛpayāparayāviṣṭoviṣīdannidamabravītarjunauvācadṛṣṭvemansvajanankṛṣṇayuyutsunsamupasthitam`
- **GRETIL (ortho):** `kṛpayāparayāviṣṭoviṣīdannidamabravītdṛṣṭvemansvajanankṛṣṇayuyutsunsamupasthitam`

### 1.30 (GRETIL 1.30, sim=0.9939)
- **Ours:** `gāṇḍīvaṃ sraṃsate hastāttvakcaiva paridahyate | / na ca śaknomyavasthātuṃ bhramatīva ca me manaḥ`
- **GRETIL:** `gāṇḍīvaṃ straṃsate hastāt tvak caiva paridahyate na ca śaknomy avasthātuṃ bhramatīva ca me manaḥ`
- **Ours (ortho):** `gānḍīvansransatehastāttvakcaivaparidahyatenacaśaknomyavasthātunbhramatīvacamemanaḥ`
- **GRETIL (ortho):** `gānḍīvanstransatehastāttvakcaivaparidahyatenacaśaknomyavasthātunbhramatīvacamemanaḥ`

### 1.35 (GRETIL 1.35, sim=0.9935)
- **Ours:** `etānna hantumicchāmi ghnato'pi madhusūdana | / api trailokyarājyasya hetoḥ kiṃ nu mahīkṛte`
- **GRETIL:** `etān na hantum icchhāmi ghnatopi madhusūdana api trailokyarājyasya hetoḥ kiṃ nu mahīkṛte`
- **Ours (ortho):** `etānnahantumicchāmighnatopimadhusūdanaapitrailokyarājyasyahetoḥkinnumahīkṛte`
- **GRETIL (ortho):** `etānnahantumicchhāmighnatopimadhusūdanaapitrailokyarājyasyahetoḥkinnumahīkṛte`

### 1.36 (GRETIL 1.36, sim=0.9939)
- **Ours:** `nihatya dhārtarāṣṭrānnaḥ kā prītiḥ syājjanārdana | / pāpamevāśrayedasmānhatvaitānātatāyinaḥ`
- **GRETIL:** `nihatya dhārtarāṣṭrān naḥ kā prītiḥ syājanārdana pāpam evāśrayed asmān hatvaitān ātatāyinaḥ`
- **Ours (ortho):** `nihatyadhārtarāṣṭrānnaḥkāprītiḥsyājjanārdanapāpamevāśrayedasmānhatvaitānātatāyinaḥ`
- **GRETIL (ortho):** `nihatyadhārtarāṣṭrānnaḥkāprītiḥsyājanārdanapāpamevāśrayedasmānhatvaitānātatāyinaḥ`

### 1.47 (GRETIL 1.47, sim=0.9294)
- **Ours:** `sañjaya uvāca / evamuktvārjunaḥ saṃkhye rathopastha upāviśat | / visṛjya saśaraṃ cāpaṃ śokasaṃvignamānasaḥ`
- **GRETIL:** `evam uktvārjunaḥ saṅkhye rathopastha upāviśat visṛjya saśaraṃ cāpaṃ śokasaṃvignamānasaḥ`
- **Ours (ortho):** `sanjayauvācaevamuktvārjunaḥsankhyerathopasthaupāviśatvisṛjyasaśarancāpanśokasanvignamānasaḥ`
- **GRETIL (ortho):** `evamuktvārjunaḥsankhyerathopasthaupāviśatvisṛjyasaśarancāpanśokasanvignamānasaḥ`

### 2.1 (GRETIL 2.1, sim=0.8462)
- **Ours:** `sañjaya uvāca / taṃ tathā kṛpayāviṣṭamaśrupūrṇākulekṣaṇam | / viṣīdantamidaṃ vākyamuvāca madhusūdanaḥ`
- **GRETIL:** `II. atha dvitīyodhyāyaḥ. (sāṅkhyayogaḥ) sañjaya uvāca taṃ tathā kṛpayāviṣṭam aśrupūrṇākulekṣaṇam viṣīdantam idaṃ vākyam uvāca madhusūdanaḥ`
- **Ours (ortho):** `sanjayauvācatantathākṛpayāviṣṭamaśrupūrṇākulekṣaṇamviṣīdantamidanvākyamuvācamadhusūdanaḥ`
- **GRETIL (ortho):** `iiathadvitīyodhyāyaḥsānkhyayogaḥsanjayauvācatantathākṛpayāviṣṭamaśrupūrṇākulekṣaṇamviṣīdantamidanvākyamuvācamadhusūdanaḥ`

### 2.4 (GRETIL 2.4, sim=0.9890)
- **Ours:** `arjuna uvāca / kathaṃ bhīṣmamahaṃ saṃkhye droṇaṃ ca madhusūdana | / iṣubhiḥ prati yotsyāmi pūjārhāvarisūdana`
- **GRETIL:** `arjuna uvāca kathaṃ bhīṣmam ahaṃ sāṅkhye droṇaṃ ca madhusūdana iṣubhiḥ pratiyotsyāmi pūjārhāv arisūdana`
- **Ours (ortho):** `arjunauvācakathanbhīṣmamahansankhyedroṇancamadhusūdanaiṣubhiḥpratiyotsyāmipūjārhāvarisūdana`
- **GRETIL (ortho):** `arjunauvācakathanbhīṣmamahansānkhyedroṇancamadhusūdanaiṣubhiḥpratiyotsyāmipūjārhāvarisūdana`

### 2.5 (GRETIL 2.5, sim=0.9869)
- **Ours:** `gurūnahatvā hi mahānubhāvān śreyo bhoktuṃ bhaikṣyamapīha loke | / hatvārthakāmāṃstu gurūnihaiva bhuñjīya bhogān rudhirapradigdhān`
- **GRETIL:** `gurūn ahatvā hi mahānubhāvān śreyo bhoktuṃ bhaikṣyam apīha loke hatvārthakāmāṃstu gurunihaiva bhuñjjīya bhogān rudhirapradigdhān`
- **Ours (ortho):** `gurūnahatvāhimahānubhāvānśreyobhoktunbhaikṣyamapīhalokehatvārthakāmānstugurūnihaivabhunjīyabhogānrudhirapradigdhān`
- **GRETIL (ortho):** `gurūnahatvāhimahānubhāvānśreyobhoktunbhaikṣyamapīhalokehatvārthakāmānstugurunihaivabhunjjīyabhogānrudhirapradigdhān`

### 2.9 (GRETIL 2.9, sim=0.9943)
- **Ours:** `sañjaya uvāca / evamuktvā hṛṣīkeśaṃ guḍākeśaḥ parantapa | / na yotsya iti govindamuktvā tūṣṇīṃ babhūva ha`
- **GRETIL:** `sañjaya uvāca evam uktvā hṛṣīkeśaṃ guḍākeśaḥ paraṃtapaḥ na yotsya iti govindam uktvā tūṣṇīṃ babhūva ha`
- **Ours (ortho):** `sanjayauvācaevamuktvāhṛṣīkeśanguḍākeśaḥparantapanayotsyaitigovindamuktvātūṣṇīnbabhūvaha`
- **GRETIL (ortho):** `sanjayauvācaevamuktvāhṛṣīkeśanguḍākeśaḥparantapaḥnayotsyaitigovindamuktvātūṣṇīnbabhūvaha`

### 2.16 (GRETIL 2.16, sim=0.9937)
- **Ours:** `nāsato vidyate bhāvo nābhāvo vidyate sataḥ | / ubhayorapi dṛṣṭo'ntastvanayostattvadarśibhiḥ`
- **GRETIL:** `nāsato vidyate bhāvo nābhāvo vidyate sataḥ ubhayor api dṛṣṭo.antas tv anayos tattvadarśibhiḥ`
- **Ours (ortho):** `nāsatovidyatebhāvonābhāvovidyatesataḥubhayorapidṛṣṭontastvanayostattvadarśibhiḥ`
- **GRETIL (ortho):** `nāsatovidyatebhāvonābhāvovidyatesataḥubhayorapidṛṣṭoantastvanayostattvadarśibhiḥ`

### 2.22 (GRETIL 2.20 (misprinted, seq 22), sim=0.9897)
- **Ours:** `vāsāṃsi jīrṇāni yathā vihāya navāni gṛhṇāti naro'parāṇi | / tathā śarīrāṇi vihāya jīrṇānyanyāni saṃyāti navāni dehī`
- **GRETIL:** `vāsāṃsi jīrṇāni yathā vihāya navāni gṛhṇāti naroparāṇi tathā śarīrāṇi vihāya jīrṇāni anyāni saṃyāti navāni dehī`
- **Ours (ortho):** `vāsānsijīrṇāniyathāvihāyanavānigṛhṇātinaroparāṇitathāśarīrāṇivihāyajīrṇānyanyānisanyātinavānidehī`
- **GRETIL (ortho):** `vāsānsijīrṇāniyathāvihāyanavānigṛhṇātinaroparāṇitathāśarīrāṇivihāyajīrṇānianyānisanyātinavānidehī`

### 2.25 (GRETIL 2.25, sim=0.9867)
- **Ours:** `avyakto'yamacintyo'yamavikāryo'yamucyate | / tasmādevaṃ viditvainaṃ nānuśocitumarhasi`
- **GRETIL:** `avyaktoyam acintyoyam avikaryoyam ucyate tasmād evaṃ viditvainaṃ nānuśocitum arhasi`
- **Ours (ortho):** `avyaktoyamacintyoyamavikāryoyamucyatetasmādevanviditvainannānuśocitumarhasi`
- **GRETIL (ortho):** `avyaktoyamacintyoyamavikaryoyamucyatetasmādevanviditvainannānuśocitumarhasi`

### 2.33 (GRETIL 2.33, sim=0.9882)
- **Ours:** `atha cettvamimaṃ dharmyaṃ saṃgrāmaṃ na kariṣyasi | / tataḥ svadharmaṃ kīrtiṃ ca hitvā pāpamavāpsyasi`
- **GRETIL:** `atha cet tvam imaṃ dhārmyaṃ saṅgrāmaṃ na kariṣyasi tataḥ svadharmaṃ kīrtiṃ ca hitvā pāpam avāpsyasi`
- **Ours (ortho):** `athacettvamimandharmyansangrāmannakariṣyasitataḥsvadharmankīrtincahitvāpāpamavāpsyasi`
- **GRETIL (ortho):** `athacettvamimandhārmyansangrāmannakariṣyasitataḥsvadharmankīrtincahitvāpāpamavāpsyasi`

### 2.45 (GRETIL 2.45, sim=0.9941)
- **Ours:** `traiguṇyaviṣayā vedā nistraiguṇyo bhavārjuna | / nirdvandvo nityasattvastho niryogakṣema ātmavān`
- **GRETIL:** `traiguṇyaviṣayā vedā nistraiguṇyo bhavārjuna nirdvandvo nityasatvastho niryogakṣema ātmavān`
- **Ours (ortho):** `traiguṇyaviṣayāvedānistraiguṇyobhavārjunanirdvandvonityasattvasthoniryogakṣemaātmavān`
- **GRETIL (ortho):** `traiguṇyaviṣayāvedānistraiguṇyobhavārjunanirdvandvonityasatvasthoniryogakṣemaātmavān`

### 2.51 (GRETIL 2.51, sim=0.9943)
- **Ours:** `karmajaṃ buddhiyuktā hi phalaṃ tyaktvā manīṣiṇaḥ | / janmabandhavinirmuktāḥ padaṃ gacchantyanāmayam`
- **GRETIL:** `karmajaṃ buddhiyuktā hi phalaṃ tyaktvā manīṣiṇaḥ janmabandhavinirmuktāḥ padaṃ gacchhanty anāmayam`
- **Ours (ortho):** `karmajanbuddhiyuktāhiphalantyaktvāmanīṣiṇaḥjanmabandhavinirmuktāḥpadangacchantyanāmayam`
- **GRETIL (ortho):** `karmajanbuddhiyuktāhiphalantyaktvāmanīṣiṇaḥjanmabandhavinirmuktāḥpadangacchhantyanāmayam`

### 2.64 (GRETIL 2.64, sim=0.9878)
- **Ours:** `rāgadveṣaviyuktaistu viṣayānindriyaiścaran | / ātmavaśyairvidheyātmā prasādamadhigacchati`
- **GRETIL:** `rāgadveṣavimuktais tu viṣayān indriyaiś caran ātmavaśyair vidheyātmā prasādam adhigacchati`
- **Ours (ortho):** `rāgadveṣaviyuktaistuviṣayānindriyaiścaranātmavaśyairvidheyātmāprasādamadhigacchati`
- **GRETIL (ortho):** `rāgadveṣavimuktaistuviṣayānindriyaiścaranātmavaśyairvidheyātmāprasādamadhigacchati`

### 2.71 (GRETIL 2.71, sim=0.9938)
- **Ours:** `vihāya kāmānyaḥ sarvān pumāṃścarati niḥspṛhaḥ | / nirmamo nirahaṃkāraḥ sa śāntimadhigacchati`
- **GRETIL:** `vihāya kāmān yaḥ sarvān pumāṃś carati niḥspṛhaḥ nirmamo nirahaṃkāraḥ sa śāntim adhigacchhati`
- **Ours (ortho):** `vihāyakāmānyaḥsarvānpumānścaratiniḥspṛhaḥnirmamonirahankāraḥsaśāntimadhigacchati`
- **GRETIL (ortho):** `vihāyakāmānyaḥsarvānpumānścaratiniḥspṛhaḥnirmamonirahankāraḥsaśāntimadhigacchhati`

### 3.1 (GRETIL 3.1, sim=0.8544)
- **Ours:** `arjuna uvāca / jyāyasī cetkarmaṇaste matā buddhirjanārdana | / tatkiṃ karmaṇi ghore māṃ niyojayasi keśava`
- **GRETIL:** `III. atha tṛtīyodhyāyaḥ. (karmayogaḥ) arjuna uvāca jyāyasī cet karmaṇas te matā buddhir janārdana tat kiṃ karmaṇi ghore māṃ niyojayasi keśava`
- **Ours (ortho):** `arjunauvācajyāyasīcetkarmaṇastematābuddhirjanārdanatatkinkarmaṇighoremānniyojayasikeśava`
- **GRETIL (ortho):** `iiiathatṛtīyodhyāyaḥkarmayogaḥarjunauvācajyāyasīcetkarmaṇastematābuddhirjanārdanatatkinkarmaṇighoremānniyojayasikeśava`

### 3.7 (GRETIL 3.7, sim=0.9814)
- **Ours:** `yastvindriyāṇi manasā niyamyārabhate'rjuna | / karmendriyaiḥ karmayogamasaktaḥ sa viśiṣyate`
- **GRETIL:** `yas tv indriyāṇi manasā niyamyārabhaterjuna karmaindriyaiḥ karmayogam asaktaḥ sa viśiṣyate`
- **Ours (ortho):** `yastvindriyāṇimanasāniyamyārabhaterjunakarmendriyaiḥkarmayogamasaktaḥsaviśiṣyate`
- **GRETIL (ortho):** `yastvindriyāṇimanasāniyamyārabhaterjunakarmaindriyaiḥkarmayogamasaktaḥsaviśiṣyate`

### 3.8 (GRETIL 3.8, sim=0.9937)
- **Ours:** `niyataṃ kuru karma tvaṃ karma jyāyo hyakarmaṇaḥ | / śarīrayātrāpi ca te na prasiddhyedakarmaṇaḥ`
- **GRETIL:** `niyataṃ kuru karma tvaṃ karma jyāyo hy akarmaṇaḥ śarīrayātrāpi ca te na prasidhyed akarmaṇaḥ`
- **Ours (ortho):** `niyatankurukarmatvankarmajyāyohyakarmaṇaḥśarīrayātrāpicatenaprasiddhyedakarmaṇaḥ`
- **GRETIL (ortho):** `niyatankurukarmatvankarmajyāyohyakarmaṇaḥśarīrayātrāpicatenaprasidhyedakarmaṇaḥ`

### 3.34 (GRETIL 3.34, sim=0.9943)
- **Ours:** `indriyasyendriyasyārthe rāgadveṣau vyavasthitau | / tayorna vaśamāgacchettau hyasya paripanthinau`
- **GRETIL:** `indriyasyendriyasyārthe rāgadveṣau vyavasthitau tayor na vaśam āgacchhet tau hy asya paripanthinau`
- **Ours (ortho):** `indriyasyendriyasyārtherāgadveṣauvyavasthitautayornavaśamāgacchettauhyasyaparipanthinau`
- **GRETIL (ortho):** `indriyasyendriyasyārtherāgadveṣauvyavasthitautayornavaśamāgacchhettauhyasyaparipanthinau`

### 3.38 (GRETIL 3.38, sim=0.9870)
- **Ours:** `dhūmenāvriyate vahniryathādarśo malena ca | / yatholbenāvṛto garbhastathā tenedamāvṛtam`
- **GRETIL:** `dhūmenāvriyate vanhir yathādarśo malena ca yatholbenāvṛto garbhas tathā tenedam āvṛtam`
- **Ours (ortho):** `dhūmenāvriyatevahniryathādarśomalenacayatholbenāvṛtogarbhastathātenedamāvṛtam`
- **GRETIL (ortho):** `dhūmenāvriyatevanhiryathādarśomalenacayatholbenāvṛtogarbhastathātenedamāvṛtam`

### 3.39 (GRETIL 3.39, sim=0.9859)
- **Ours:** `āvṛtaṃ jñānametena jñānino nityavairiṇā | / kāmarūpeṇa kaunteya duṣpūreṇānalena ca`
- **GRETIL:** `āvṛtaṃ jñānam etena jñānino nityavairiṇā kāmarupeṇa kaunteya duṣpūreṇānalena ca`
- **Ours (ortho):** `āvṛtanjñānametenajñāninonityavairiṇākāmarūpeṇakaunteyaduṣpūreṇānalenaca`
- **GRETIL (ortho):** `āvṛtanjñānametenajñāninonityavairiṇākāmarupeṇakaunteyaduṣpūreṇānalenaca`

### 4.1 (GRETIL 4.1, sim=0.8087)
- **Ours:** `śrībhagavānuvāca / imaṃ vivasvate yogaṃ proktavānahamavyayam | / vivasvānmanave prāha manurikṣvākave'bravīt`
- **GRETIL:** `IV. atha caturthodhyāyaḥ. (jñānakarmasaṃnyāsayogaḥ) śrībhagavān uvāca imaṃ vivasvate yogaṃ proktavān aham avyayam vivasvān manave prāha manur ikṣvākavebravīt`
- **Ours (ortho):** `śrībhagavānuvācaimanvivasvateyoganproktavānahamavyayamvivasvānmanaveprāhamanurikṣvākavebravīt`
- **GRETIL (ortho):** `ivathacaturthodhyāyaḥjñānakarmasannyāsayogaḥśrībhagavānuvācaimanvivasvateyoganproktavānahamavyayamvivasvānmanaveprāhamanurikṣvākavebravīt`

### 4.25 (GRETIL 4.25, sim=0.9870)
- **Ours:** `daivamevāpare yajñaṃ yoginaḥ paryupāsate | / brahmāgnāvapare yajñaṃ yajñenaivopajuhvati`
- **GRETIL:** `daivam evāpare yajñaṃ yoginaḥ paryupāsate brahmāgnāv apare yajñaṃ yajñenaivopajuvhati`
- **Ours (ortho):** `daivamevāpareyajñanyoginaḥparyupāsatebrahmāgnāvapareyajñanyajñenaivopajuhvati`
- **GRETIL (ortho):** `daivamevāpareyajñanyoginaḥparyupāsatebrahmāgnāvapareyajñanyajñenaivopajuvhati`

### 4.26 (GRETIL 4.26, sim=0.9747)
- **Ours:** `śrotrādīnīndriyāṇyanye saṃyamāgniṣu juhvati | / śabdādīnviṣayānanya indriyāgniṣu juhvati`
- **GRETIL:** `śrotrādīnīndriyāṇy anye saṃyamāgniṣu juvhati śabdādīn viṣayān anya indriyāgniṣu juvhati`
- **Ours (ortho):** `śrotrādīnīndriyāṇyanyesanyamāgniṣujuhvatiśabdādīnviṣayānanyaindriyāgniṣujuhvati`
- **GRETIL (ortho):** `śrotrādīnīndriyāṇyanyesanyamāgniṣujuvhatiśabdādīnviṣayānanyaindriyāgniṣujuvhati`

### 4.27 (GRETIL 4.27, sim=0.9867)
- **Ours:** `sarvāṇīndriyakarmāṇi prāṇakarmāṇi cāpare | / ātmasaṃyamayogāgnau juhvati jñānadīpite`
- **GRETIL:** `sarvāṇīndriyakarmāṇi prāṇakarmāṇi cāpare ātmasaṃyamayogāgnau juvhati jñānadīpite`
- **Ours (ortho):** `sarvāṇīndriyakarmāṇiprāṇakarmāṇicāpareātmasanyamayogāgnaujuhvatijñānadīpite`
- **GRETIL (ortho):** `sarvāṇīndriyakarmāṇiprāṇakarmāṇicāpareātmasanyamayogāgnaujuvhatijñānadīpite`

### 4.29 (GRETIL 4.29, sim=0.9867)
- **Ours:** `apāne juhvati prāṇaṃ prāṇe'pānaṃ tathāpare | / prāṇāpānagatī ruddhvā prāṇāyāmaparāyaṇāḥ`
- **GRETIL:** `apāne juvhati prāṇaṃ prāṇepānaṃ tathāpare prāṇāpānagatī ruddhvā prāṇāyāmaparāyaṇāḥ`
- **Ours (ortho):** `apānejuhvatiprāṇanprāṇepānantathāpareprāṇāpānagatīruddhvāprāṇāyāmaparāyaṇāḥ`
- **GRETIL (ortho):** `apānejuvhatiprāṇanprāṇepānantathāpareprāṇāpānagatīruddhvāprāṇāyāmaparāyaṇāḥ`

### 4.30 (GRETIL 4.30, sim=0.9867)
- **Ours:** `apare niyatāhārāḥ prāṇānprāṇeṣu juhvati | / sarve'pyete yajñavido yajñakṣapitakalmaṣāḥ`
- **GRETIL:** `apare niyatāhārāḥ prāṇān prāṇeṣu juvhati sarvepy ete yajñavido yajñakṣapitakalmaṣāḥ`
- **Ours (ortho):** `apareniyatāhārāḥprāṇānprāṇeṣujuhvatisarvepyeteyajñavidoyajñakṣapitakalmaṣāḥ`
- **GRETIL (ortho):** `apareniyatāhārāḥprāṇānprāṇeṣujuvhatisarvepyeteyajñavidoyajñakṣapitakalmaṣāḥ`

### 4.42 (GRETIL 4.42, sim=0.9888)
- **Ours:** `tasmādajñānasambhūtaṃ hṛtsthaṃ jñānāsinātmanaḥ | / chittvainaṃ saṃśayaṃ yogamātiṣṭhottiṣṭha bhārata`
- **GRETIL:** `tasmād ajñānasañbhūtaṃ hṛtsthaṃ jñānāsinātmanaḥ chittvainaṃ saṃśayaṃ yogam ātiṣṭhottiṣṭha bhārata`
- **Ours (ortho):** `tasmādajñānasanbhūtanhṛtsthanjñānāsinātmanaḥchittvainansanśayanyogamātiṣṭhottiṣṭhabhārata`
- **GRETIL (ortho):** `tasmādajñānasañbhūtanhṛtsthanjñānāsinātmanaḥchittvainansanśayanyogamātiṣṭhottiṣṭhabhārata`

### 5.1 (GRETIL 5.1, sim=0.8505)
- **Ours:** `arjuna uvāca / saṃnyāsaṃ karmaṇāṃ kṛṣṇa punaryogaṃ ca śaṃsasi | / yacchreya etayorekaṃ tanme brūhi suniścitam`
- **GRETIL:** `V. atha pañcamodhyāyaḥ. (saṃnyāsayogaḥ) arjuna uvāca saṃnyāsaṃ karmaṇāṃ kṛṣṇa punar yogaṃ ca śaṃsasi yac chreya etayor ekaṃ tan me brūhi suniścitam`
- **Ours (ortho):** `arjunauvācasannyāsankarmaṇānkṛṣṇapunaryogancaśansasiyacchreyaetayorekantanmebrūhisuniścitam`
- **GRETIL (ortho):** `vathapancamodhyāyaḥsannyāsayogaḥarjunauvācasannyāsankarmaṇānkṛṣṇapunaryogancaśansasiyacchreyaetayorekantanmebrūhisuniścitam`

### 5.2 (GRETIL 5.2, sim=0.9091)
- **Ours:** `saṃnyāsaḥ karmayogaśca niḥśreyasakarāvubhau | / tayostu karmasaṃnyāsātkarmayogo viśiṣyate`
- **GRETIL:** `śrībhagavān uvāca saṃnyāsaḥ karmayogaś ca niḥśreyasakarāv ubhau tayos tu karmasaṃnyāsāt karmayogo viśiṣyate`
- **Ours (ortho):** `sannyāsaḥkarmayogaścaniḥśreyasakarāvubhautayostukarmasannyāsātkarmayogoviśiṣyate`
- **GRETIL (ortho):** `śrībhagavānuvācasannyāsaḥkarmayogaścaniḥśreyasakarāvubhautayostukarmasannyāsātkarmayogoviśiṣyate`

### 6.1 (GRETIL 6.1, sim=0.8430)
- **Ours:** `śrībhagavānuvāca / anāśritaḥ karmaphalaṃ kāryaṃ karma karoti yaḥ | / sa saṃnyāsī ca yogī ca na niragnirna cākriyaḥ`
- **GRETIL:** `VI. atha ṣaṣṭhodhyāyaḥ. (ātmasaṃyamayogaḥ) śrībhagavān uvāca anāśritaḥ karmaphalaṃ kāryaṃ karma karoti yaḥ sa saṃnyāsī ca yogī ca na niragnir na cākriyaḥ`
- **Ours (ortho):** `śrībhagavānuvācaanāśritaḥkarmaphalankāryankarmakarotiyaḥsasannyāsīcayogīcananiragnirnacākriyaḥ`
- **GRETIL (ortho):** `viathaṣaṣṭhodhyāyaḥātmasanyamayogaḥśrībhagavānuvācaanāśritaḥkarmaphalankāryankarmakarotiyaḥsasannyāsīcayogīcananiragnirnacākriyaḥ`

### 6.23 (GRETIL 6.23, sim=0.9937)
- **Ours:** `taṃ vidyādduḥkhasaṃyogaviyogaṃ yogasaṃjñitam | / sa niścayena yoktavyo yogo'nirviṇṇacetasā`
- **GRETIL:** `taṃ vidyādḥ duḥkhasaṃyogaviyogaṃ yogasaṃjñitam sa niścayena yoktavyo yogonirviṇṇacetasā`
- **Ours (ortho):** `tanvidyādduḥkhasanyogaviyoganyogasanjñitamsaniścayenayoktavyoyogonirviṇṇacetasā`
- **GRETIL (ortho):** `tanvidyādḥduḥkhasanyogaviyoganyogasanjñitamsaniścayenayoktavyoyogonirviṇṇacetasā`

### 6.35 (GRETIL 6.35, sim=0.9890)
- **Ours:** `śrībhagavānuvāca / asaṃśayaṃ mahābāho mano durnigrahaṃ calam | / abhyāsena tu kaunteya vairāgyeṇa ca gṛhyate`
- **GRETIL:** `śrībhagavān uvāca asañśayaṃ mahābāho mano durnigrahaṃ calam abhyāsena tu kaunteya vairāgyeṇa ca gṛhyate`
- **Ours (ortho):** `śrībhagavānuvācaasanśayanmahābāhomanodurnigrahancalamabhyāsenatukaunteyavairāgyeṇacagṛhyate`
- **GRETIL (ortho):** `śrībhagavānuvācaasañśayanmahābāhomanodurnigrahancalamabhyāsenatukaunteyavairāgyeṇacagṛhyate`

### 6.38 (GRETIL 6.38, sim=0.9940)
- **Ours:** `kaccinnobhayavibhraṣṭaśchinnābhramiva naśyati | / apratiṣṭho mahābāho vimūḍho brahmaṇaḥ pathi`
- **GRETIL:** `kacchin nobhayavibhraṣṭaś chinnābhram iva naśyati apratiṣṭho mahābāho vimūḍho brahmaṇaḥ pathi`
- **Ours (ortho):** `kaccinnobhayavibhraṣṭaśchinnābhramivanaśyatiapratiṣṭhomahābāhovimūḍhobrahmaṇaḥpathi`
- **GRETIL (ortho):** `kacchinnobhayavibhraṣṭaśchinnābhramivanaśyatiapratiṣṭhomahābāhovimūḍhobrahmaṇaḥpathi`

### 7.1 (GRETIL 7.1, sim=0.8390)
- **Ours:** `śrībhagavānuvāca / mayyāsaktamanāḥ pārtha yogaṃ yuñjanmadāśrayaḥ | / asaṃśayaṃ samagraṃ māṃ yathā jñāsyasi tacchṛṇu`
- **GRETIL:** `VII. atha saptamodhyāyaḥ. (jñānavijñānayogaḥ) śrībhagavān uvāca mayy āsaktamanāḥ pārtha yogaṃ yuñjan madāśrayaḥ asaṃśayaṃ samagraṃ māṃ yathā jñāsyasi tac chṛṇu`
- **Ours (ortho):** `śrībhagavānuvācamayyāsaktamanāḥpārthayoganyunjanmadāśrayaḥasanśayansamagranmānyathājñāsyasitacchṛṇu`
- **GRETIL (ortho):** `viiathasaptamodhyāyaḥjñānavijñānayogaḥśrībhagavānuvācamayyāsaktamanāḥpārthayoganyunjanmadāśrayaḥasanśayansamagranmānyathājñāsyasitacchṛṇu`

### 7.2 (GRETIL 7.2, sim=0.9939)
- **Ours:** `jñānaṃ te'haṃ savijñānamidaṃ vakṣyāmyaśeṣataḥ | / yajjñātvā neha bhūyo'nyajjñātavyamavaśiṣyate`
- **GRETIL:** `jñānaṃ tehaṃ savijñānam idaṃ vakṣyāmy aśeṣataḥ yaj jñātvā neha bhūyo.anyaj jñātavyam avaśiṣyate`
- **Ours (ortho):** `jñānantehansavijñānamidanvakṣyāmyaśeṣataḥyajjñātvānehabhūyonyajjñātavyamavaśiṣyate`
- **GRETIL (ortho):** `jñānantehansavijñānamidanvakṣyāmyaśeṣataḥyajjñātvānehabhūyoanyajjñātavyamavaśiṣyate`

### 7.8 (GRETIL 7.8, sim=0.9938)
- **Ours:** `raso'hamapsu kaunteya prabhāsmi śaśisūryayoḥ | / praṇavaḥ sarvavedeṣu śabdaḥ khe pauruṣaṃ nṛṣu`
- **GRETIL:** `raso.aham apsu kaunteya prabhāsmi śaśisūryayoḥ praṇavaḥ sarvavedeṣu śabdaḥ khe pauruṣaṃ nṛṣu`
- **Ours (ortho):** `rasohamapsukaunteyaprabhāsmiśaśisūryayoḥpraṇavaḥsarvavedeṣuśabdaḥkhepauruṣannṛṣu`
- **GRETIL (ortho):** `rasoahamapsukaunteyaprabhāsmiśaśisūryayoḥpraṇavaḥsarvavedeṣuśabdaḥkhepauruṣannṛṣu`

### 7.11 (GRETIL 7.11, sim=0.9936)
- **Ours:** `balaṃ balavatāṃ cāhaṃ kāmarāgavivarjitam | / dharmāviruddho bhūteṣu kāmo'smi bharatarṣabha`
- **GRETIL:** `balaṃ balavatāṃ cāhaṃ kāmarāgavivarjitam dharmāviruddho bhūteṣu kāmo.asmi bharatarṣabha`
- **Ours (ortho):** `balanbalavatāncāhankāmarāgavivarjitamdharmāviruddhobhūteṣukāmosmibharatarṣabha`
- **GRETIL (ortho):** `balanbalavatāncāhankāmarāgavivarjitamdharmāviruddhobhūteṣukāmoasmibharatarṣabha`

### 7.12 (GRETIL 7.12, sim=0.9933)
- **Ours:** `ye caiva sāttvikā bhāvā rājasāstāmasāśca ye | / matta eveti tānviddhi na tvahaṃ teṣu te mayi`
- **GRETIL:** `ye caiva sātvikā bhāvā rājasās tāmasāś ca ye matta eveti tān viddhi na tv ahaṃ teṣu te mayi`
- **Ours (ortho):** `yecaivasāttvikābhāvārājasāstāmasāścayemattaevetitānviddhinatvahanteṣutemayi`
- **GRETIL (ortho):** `yecaivasātvikābhāvārājasāstāmasāścayemattaevetitānviddhinatvahanteṣutemayi`

### 7.22 (GRETIL 7.22, sim=0.9935)
- **Ours:** `sa tayā śraddhayā yuktastasyārādhanamīhate | / labhate ca tataḥ kāmānmayaiva vihitānhi tān`
- **GRETIL:** `sa tayā śraddhayā yuktas tasyārādhanam īhate labhate ca tataḥ kāmān mayaivaḥ vihitān hi tān`
- **Ours (ortho):** `satayāśraddhayāyuktastasyārādhanamīhatelabhatecatataḥkāmānmayaivavihitānhitān`
- **GRETIL (ortho):** `satayāśraddhayāyuktastasyārādhanamīhatelabhatecatataḥkāmānmayaivaḥvihitānhitān`

### 8.1 (GRETIL 8.1, sim=0.8333)
- **Ours:** `arjuna uvāca / kiṃ tadbrahma kimadhyātmaṃ kiṃ karma puruṣottama | / adhibhūtaṃ ca kiṃ proktamadhidaivaṃ kimucyate`
- **GRETIL:** `VIII. atha aṣṭamodhyāyaḥ. (akṣarabrahmayogaḥ) arjuna uvāca kiṃ tad brahma kim adhyātmaṃ kiṃ karma puruṣottama adhibhūtaṃ ca kiṃ proktam adhidaivaṃ kim ucyate`
- **Ours (ortho):** `arjunauvācakintadbrahmakimadhyātmankinkarmapuruṣottamaadhibhūtancakinproktamadhidaivankimucyate`
- **GRETIL (ortho):** `viiiathaaṣṭamodhyāyaḥakṣarabrahmayogaḥarjunauvācakintadbrahmakimadhyātmankinkarmapuruṣottamaadhibhūtancakinproktamadhidaivankimucyate`

### 8.7 (GRETIL 8.7, sim=0.9875)
- **Ours:** `tasmātsarveṣu kāleṣu māmanusmara yudhya ca | / mayyarpitamanobuddhirmāmevaiṣyasyasaṃśayam`
- **GRETIL:** `tasmāt sarveṣu kāleṣu mām anusmara yudhya ca mayy arpitamanobuddhir mām evaiṣyasy asaṃśayaḥ`
- **Ours (ortho):** `tasmātsarveṣukāleṣumāmanusmarayudhyacamayyarpitamanobuddhirmāmevaiṣyasyasanśayam`
- **GRETIL (ortho):** `tasmātsarveṣukāleṣumāmanusmarayudhyacamayyarpitamanobuddhirmāmevaiṣyasyasanśayaḥ`

### 8.9 (GRETIL 8.9, sim=0.9808)
- **Ours:** `kaviṃ purāṇamanuśāsitāramaṇoraṇīyāṃsamanusmaredyaḥ | / sarvasya dhātāramacintyarūpamādityavarṇaṃ tamasaḥ parastāt`
- **GRETIL:** `kaviṃ purāṇam anuśāsitāraṃ aṇor aṇīyāṃsam anusmared yaḥ sarvasya dhātāram acintyarūpaṃ ādityavarṇaṃ tamasaḥ parastāt`
- **Ours (ortho):** `kavinpurāṇamanuśāsitāramaṇoraṇīyānsamanusmaredyaḥsarvasyadhātāramacintyarūpamādityavarṇantamasaḥparastāt`
- **GRETIL (ortho):** `kavinpurāṇamanuśāsitāranaṇoraṇīyānsamanusmaredyaḥsarvasyadhātāramacintyarūpanādityavarṇantamasaḥparastāt`

### 8.17 (GRETIL 8.17, sim=0.9937)
- **Ours:** `sahasrayugaparyantamaharyadbrahmaṇo viduḥ | / rātriṃ yugasahasrāntāṃ te'horātravido janāḥ`
- **GRETIL:** `sahasrayugaparyantam ahar yad brahmaṇo viduḥ rātriṃ yugasahasrāntāṃ te.ahorātravido janāḥ`
- **Ours (ortho):** `sahasrayugaparyantamaharyadbrahmaṇoviduḥrātrinyugasahasrāntāntehorātravidojanāḥ`
- **GRETIL (ortho):** `sahasrayugaparyantamaharyadbrahmaṇoviduḥrātrinyugasahasrāntānteahorātravidojanāḥ`

### 8.24 (GRETIL 8.24, sim=0.9938)
- **Ours:** `agnirjyotirahaḥ śuklaḥ ṣaṇmāsā uttarāyaṇam | / tatra prayātā gacchanti brahma brahmavido janāḥ`
- **GRETIL:** `agnir jotir ahaḥ śuklaḥ ṣaṇmāsā uttarāyaṇam tatra prayātā gacchanti brahma brahmavido janāḥ`
- **Ours (ortho):** `agnirjyotirahaḥśuklaḥṣaṇmāsāuttarāyaṇamtatraprayātāgacchantibrahmabrahmavidojanāḥ`
- **GRETIL (ortho):** `agnirjotirahaḥśuklaḥṣaṇmāsāuttarāyaṇamtatraprayātāgacchantibrahmabrahmavidojanāḥ`

### 9.1 (GRETIL 9.1, sim=0.8220)
- **Ours:** `śrībhagavānuvāca / idaṃ tu te guhyatamaṃ pravakṣyāmyanasūyave | / jñānaṃ vijñānasahitaṃ yajjñātvā mokṣyase'śubhāt`
- **GRETIL:** `IX. atha navamodhyāyaḥ. (rājavidyārājaguhyayogaḥ) śrībhagavān uvāca idaṃ tu te guhyatamaṃ pravakṣyāmy anasūyave jñānaṃ vijñānasahitaṃ yaj jñātvā mokṣyaseśubhāt`
- **Ours (ortho):** `śrībhagavānuvācaidantuteguhyatamanpravakṣyāmyanasūyavejñānanvijñānasahitanyajjñātvāmokṣyaseśubhāt`
- **GRETIL (ortho):** `ixathanavamodhyāyaḥrājavidyārājaguhyayogaḥśrībhagavānuvācaidantuteguhyatamanpravakṣyāmyanasūyavejñānanvijñānasahitanyajjñātvāmokṣyaseśubhāt`

### 9.16 (GRETIL 9.16, sim=0.9937)
- **Ours:** `ahaṃ kraturahaṃ yajñaḥ svadhāhamahamauṣadham | / mantro'hamahamevājyamahamagnirahaṃ hutam`
- **GRETIL:** `ahaṃ kratur ahaṃ yajñaḥ svadhāham aham auṣadham mantro.aham aham evājyam aham agnir ahaṃ hutam`
- **Ours (ortho):** `ahankraturahanyajñaḥsvadhāhamahamauṣadhanmantrohamahamevājyamahamagnirahanhutam`
- **GRETIL (ortho):** `ahankraturahanyajñaḥsvadhāhamahamauṣadhanmantroahamahamevājyamahamagnirahanhutam`

### 9.18 (GRETIL 9.18, sim=0.9882)
- **Ours:** `gatirbhartā prabhuḥ sākṣī nivāsaḥ śaraṇaṃ suhṛt | / prabhavaḥ pralayaḥ sthānaṃ nidhānaṃ bījamavyayam`
- **GRETIL:** `gatir bhartā prabhuḥ sākṣī nivāsaḥ śaraṇaṃ suhṛt prabhavaḥ pralayaḥ sthānaṃ nidhānaṃ bījam avyam`
- **Ours (ortho):** `gatirbhartāprabhuḥsākṣīnivāsaḥśaraṇansuhṛtprabhavaḥpralayaḥsthānannidhānanbījamavyayam`
- **GRETIL (ortho):** `gatirbhartāprabhuḥsākṣīnivāsaḥśaraṇansuhṛtprabhavaḥpralayaḥsthānannidhānanbījamavyam`

### 9.19 (GRETIL 9.19, sim=0.9868)
- **Ours:** `tapāmyahamahaṃ varṣaṃ nigṛhṇāmyutsṛjāmi ca | / amṛtaṃ caiva mṛtyuśca sadasaccāhamarjuna`
- **GRETIL:** `tapāmy aham ahaṃ varṣaṃ nigṛṇhāmy utsṛjāmi ca amṛtaṃ caiva mṛtyuś ca sad asac cāham arjuna`
- **Ours (ortho):** `tapāmyahamahanvarṣannigṛhṇāmyutsṛjāmicaamṛtancaivamṛtyuścasadasaccāhamarjuna`
- **GRETIL (ortho):** `tapāmyahamahanvarṣannigṛṇhāmyutsṛjāmicaamṛtancaivamṛtyuścasadasaccāhamarjuna`

### 9.20 (GRETIL 9.20, sim=0.9912)
- **Ours:** `traividyā māṃ somapāḥ pūtapāpā / yajñairiṣṭvā svargatiṃ prārthayante | / te puṇyamāsādya surendraloka- / maśnanti divyāndivi devabhogān`
- **GRETIL:** `traividyā māṃ somapāḥ pūtapāpā yajñair iṣṭvā svargatiṃ prārthayante te puṇyam āsādya surendralokaṃ aśnanti divyān divi devabhogān`
- **Ours (ortho):** `traividyāmānsomapāḥpūtapāpāyajñairiṣṭvāsvargatinprārthayantetepuṇyamāsādyasurendralokamaśnantidivyāndividevabhogān`
- **GRETIL (ortho):** `traividyāmānsomapāḥpūtapāpāyajñairiṣṭvāsvargatinprārthayantetepuṇyamāsādyasurendralokanaśnantidivyāndividevabhogān`

### 9.25 (GRETIL 9.25, sim=0.9872)
- **Ours:** `yānti devavratā devānpitṝnyānti pitṛvratāḥ | / bhūtāni yānti bhūtejyā yānti madyājino'pi mām`
- **GRETIL:** `yānti devavratā devān pitṛn yānti pitṛvratāḥ bhūtāni yānti bhūtejyā yānti madyājinopi mām`
- **Ours (ortho):** `yāntidevavratādevānpitṝnyāntipitṛvratāḥbhūtāniyāntibhūtejyāyāntimadyājinopimām`
- **GRETIL (ortho):** `yāntidevavratādevānpitṛnyāntipitṛvratāḥbhūtāniyāntibhūtejyāyāntimadyājinopimām`

### 9.31 (GRETIL 9.31, sim=0.9942)
- **Ours:** `kṣipraṃ bhavati dharmātmā śaśvacchāntiṃ nigacchati | / kaunteya prati jānīhi na me bhaktaḥ praṇaśyati`
- **GRETIL:** `kṣipraṃ bhavati dharmātmā śaśvacchāntiṃ nigacchhati kaunteya pratijānīhi na me bhaktaḥ praṇaśyati`
- **Ours (ortho):** `kṣipranbhavatidharmātmāśaśvacchāntinnigacchatikaunteyapratijānīhinamebhaktaḥpraṇaśyati`
- **GRETIL (ortho):** `kṣipranbhavatidharmātmāśaśvacchāntinnigacchhatikaunteyapratijānīhinamebhaktaḥpraṇaśyati`

### 10.1 (GRETIL 10.1, sim=0.8544)
- **Ours:** `śrībhagavānuvāca / bhūya eva mahābāho śṛṇu me paramaṃ vacaḥ | / yatte'haṃ prīyamāṇāya vakṣyāmi hitakāmyayā`
- **GRETIL:** `X. atha daśamodhyāyaḥ. (vibhūtiyogaḥ) śrībhagavānuvāca bhūya eva mahābāho śṛṇu me paramaṃ vacaḥ yat tehaṃ prīyamāṇāya vakṣyāmi hitakāmyayā`
- **Ours (ortho):** `śrībhagavānuvācabhūyaevamahābāhośṛṇumeparamanvacaḥyattehanprīyamāṇāyavakṣyāmihitakāmyayā`
- **GRETIL (ortho):** `xathadaśamodhyāyaḥvibhūtiyogaḥśrībhagavānuvācabhūyaevamahābāhośṛṇumeparamanvacaḥyattehanprīyamāṇāyavakṣyāmihitakāmyayā`

### 10.29 (GRETIL 10.29, sim=0.9863)
- **Ours:** `anantaścāsmi nāgānāṃ varuṇo yādasāmaham | / pitṝṇāmaryamā cāsmi yamaḥ saṃyamatāmaham`
- **GRETIL:** `anantaś cāsmi nāgānāṃ varuṇo yādasām aham pitṛṇām aryamā cāsmi yamaḥ saṃyamatām aham`
- **Ours (ortho):** `anantaścāsmināgānānvaruṇoyādasāmahanpitṝṇāmaryamācāsmiyamaḥsanyamatāmaham`
- **GRETIL (ortho):** `anantaścāsmināgānānvaruṇoyādasāmahanpitṛṇāmaryamācāsmiyamaḥsanyamatāmaham`

### 10.30 (GRETIL 10.30, sim=0.9877)
- **Ours:** `prahlādaścāsmi daityānāṃ kālaḥ kalayatāmaham | / mṛgāṇāṃ ca mṛgendro'haṃ vainateyaśca pakṣiṇām`
- **GRETIL:** `pralhādaś cāsmi daityānāṃ kālaḥ kalayatām aham mṛgāṇāṃ ca mṛgendrohaṃ vainateyaś ca pakṣiṇām`
- **Ours (ortho):** `prahlādaścāsmidaityānānkālaḥkalayatāmahanmṛgāṇāncamṛgendrohanvainateyaścapakṣiṇām`
- **GRETIL (ortho):** `pralhādaścāsmidaityānānkālaḥkalayatāmahanmṛgāṇāncamṛgendrohanvainateyaścapakṣiṇām`

### 10.31 (GRETIL 10.31, sim=0.9936)
- **Ours:** `pavanaḥ pavatāmasmi rāmaḥ śastrabhṛtāmaham | / jhaṣāṇāṃ makaraścāsmi srotasāmasmi jāhnavī`
- **GRETIL:** `pavanaḥ pavatām asmi rāmaḥ śastrabhṛtām aham jhaṣāṇāṃ makaraś cāsmi strotasām asmi jāhnavī`
- **Ours (ortho):** `pavanaḥpavatāmasmirāmaḥśastrabhṛtāmahamjhaṣāṇānmakaraścāsmisrotasāmasmijāhnavī`
- **GRETIL (ortho):** `pavanaḥpavatāmasmirāmaḥśastrabhṛtāmahamjhaṣāṇānmakaraścāsmistrotasāmasmijāhnavī`

### 10.36 (GRETIL 10.36, sim=0.9875)
- **Ours:** `dyūtaṃ chalayatāmasmi tejastejasvināmaham | / jayo'smi vyavasāyo'smi sattvaṃ sattvavatāmaham`
- **GRETIL:** `dyutaṃ chalayatām asmi tejas tejasvinām aham jayosmi vyavasāyosmi sattvaṃ sattvavatām aham`
- **Ours (ortho):** `dyūtanchalayatāmasmitejastejasvināmahamjayosmivyavasāyosmisattvansattvavatāmaham`
- **GRETIL (ortho):** `dyutanchalayatāmasmitejastejasvināmahamjayosmivyavasāyosmisattvansattvavatāmaham`

### 11.1 (GRETIL 11.1, sim=0.8178)
- **Ours:** `arjuna uvāca / madanugrahāya paramaṃ guhyamadhyātmasaṃjñitam | / yattvayoktaṃ vacastena moho'yaṃ vigato mama`
- **GRETIL:** `XI. athaikādaśodhyāyaḥ. (viśvarūpadarśanayogaḥ) arjuna uvāca madanugrahāya paramaṃ guhyam adhyātmasaṃjñitam yat tvayoktaṃ vacas tena mohoyaṃ vigato mama`
- **Ours (ortho):** `arjunauvācamadanugrahāyaparamanguhyamadhyātmasanjñitamyattvayoktanvacastenamohoyanvigatomama`
- **GRETIL (ortho):** `xiathaikādaśodhyāyaḥviśvarūpadarśanayogaḥarjunauvācamadanugrahāyaparamanguhyamadhyātmasanjñitamyattvayoktanvacastenamohoyanvigatomama`

### 11.5 (GRETIL 11.5, sim=0.9944)
- **Ours:** `śrībhagavānuvāca / paśya me pārtha rūpāṇi śataśo'tha sahasraśaḥ | / nānāvidhāni divyāni nānāvarṇākṛtīni ca`
- **GRETIL:** `śrībhagavān uvāca paśya me pārtha rūpāṇi śataśotha sahastraśaḥ nānāvidhāni divyāni nānāvarṇākṛtīni ca`
- **Ours (ortho):** `śrībhagavānuvācapaśyamepārtharūpāṇiśataśothasahasraśaḥnānāvidhānidivyāninānāvarṇākṛtīnica`
- **GRETIL (ortho):** `śrībhagavānuvācapaśyamepārtharūpāṇiśataśothasahastraśaḥnānāvidhānidivyāninānāvarṇākṛtīnica`

### 11.12 (GRETIL 11.12, sim=0.9938)
- **Ours:** `divi sūryasahasrasya bhavedyugapadutthitā | / yadi bhāḥ sadṛśī sā syādbhāsastasya mahātmanaḥ`
- **GRETIL:** `divi sūryasahastrasya bhaved yugapad utthitā yadi bhāḥ sadṛśī sā syād bhāsas tasya mahātmanaḥ`
- **Ours (ortho):** `divisūryasahasrasyabhavedyugapadutthitāyadibhāḥsadṛśīsāsyādbhāsastasyamahātmanaḥ`
- **GRETIL (ortho):** `divisūryasahastrasyabhavedyugapadutthitāyadibhāḥsadṛśīsāsyādbhāsastasyamahātmanaḥ`

### 11.15 (GRETIL 11.15, sim=0.9918)
- **Ours:** `arjuna uvāca / paśyāmi devāṃstava deva dehe / sarvāṃstathā bhūtaviśeṣasaṃghān | / brahmāṇamīśaṃ kamalāsanastha- / mṛṣīṃśca sarvānuragāṃśca divyān`
- **GRETIL:** `arjuna uvāca paśyāmi devāṃs tava deva dehe sarvāṃs tathā bhūtaviśeṣasaṃghān brahmāṇam īśaṃ kamalāsanasthaṃ ṛṣīṃś ca sarvān uragāṃś ca divyān`
- **Ours (ortho):** `arjunauvācapaśyāmidevānstavadevadehesarvānstathābhūtaviśeṣasanghānbrahmāṇamīśankamalāsanasthamṛṣīnścasarvānuragānścadivyān`
- **GRETIL (ortho):** `arjunauvācapaśyāmidevānstavadevadehesarvānstathābhūtaviśeṣasanghānbrahmāṇamīśankamalāsanasthanṛṣīnścasarvānuragānścadivyān`

### 11.20 (GRETIL 11.20, sim=0.9915)
- **Ours:** `dyāvāpṛthivyoridamantaraṃ hi / vyāptaṃ tvayaikena diśaśca sarvāḥ | / dṛṣṭvādbhutaṃ rūpamugraṃ tavedaṃ / lokatrayaṃ pravyathitaṃ mahātman`
- **GRETIL:** `dyāvāpṛthivyor idam antaraṃ hi vyāptaṃ tvayaikena diśaś ca sarvāḥ dṛṣṭvādbhutaṃ rupam ugraṃ tavedaṃ lokatrayaṃ pravyathitaṃ mahātman`
- **Ours (ortho):** `dyāvāpṛthivyoridamantaranhivyāptantvayaikenadiśaścasarvāḥdṛṣṭvādbhutanrūpamugrantavedanlokatrayanpravyathitanmahātman`
- **GRETIL (ortho):** `dyāvāpṛthivyoridamantaranhivyāptantvayaikenadiśaścasarvāḥdṛṣṭvādbhutanrupamugrantavedanlokatrayanpravyathitanmahātman`

### 11.23 (GRETIL 11.23, sim=0.9908)
- **Ours:** `rūpaṃ mahatte bahuvaktranetraṃ / mahābāho bahubāhūrupādam | / bahūdaraṃ bahudaṃṣṭrākarālaṃ / dṛṣṭvā lokāḥ pravyathitāstathāham`
- **GRETIL:** `rūpaṃ mahat te bahuvaktranetraṃ mahābāho bahubāhūrupādam bahūdaraṃ bahudañṣṭrākarālaṃ dṛṣṭvā lokāḥ pravyathitās tathāham`
- **Ours (ortho):** `rūpanmahattebahuvaktranetranmahābāhobahubāhūrupādanbahūdaranbahudanṣṭrākarālandṛṣṭvālokāḥpravyathitāstathāham`
- **GRETIL (ortho):** `rūpanmahattebahuvaktranetranmahābāhobahubāhūrupādanbahūdaranbahudañṣṭrākarālandṛṣṭvālokāḥpravyathitāstathāham`

### 11.39 (GRETIL 11.39, sim=0.9954)
- **Ours:** `vāyuryamo'gnirvaruṇaḥ śaśāṅkaḥ / prajāpatistvaṃ prapitāmahaśca | / namo namaste'stu sahasrakṛtvaḥ / punaśca bhūyo'pi namo namaste`
- **GRETIL:** `vāyur yamognir varuṇaḥ śaśāṅkaḥ prajāpatis tvaṃ prapitāmahaś ca namo namas testu sahastrakṛtvaḥ punaś ca bhūyopi namo namas te`
- **Ours (ortho):** `vāyuryamognirvaruṇaḥśaśānkaḥprajāpatistvanprapitāmahaścanamonamastestusahasrakṛtvaḥpunaścabhūyopinamonamaste`
- **GRETIL (ortho):** `vāyuryamognirvaruṇaḥśaśānkaḥprajāpatistvanprapitāmahaścanamonamastestusahastrakṛtvaḥpunaścabhūyopinamonamaste`

### 11.46 (GRETIL 11.46, sim=0.9862)
- **Ours:** `kirīṭinaṃ gadinaṃ cakrahasta- / micchāmi tvāṃ draṣṭumahaṃ tathaiva | / tenaiva rūpeṇa caturbhujena / sahasrabāho bhava viśvamūrte`
- **GRETIL:** `kirīṭinaṃ gadinaṃ cakrahastaṃ icchāmi tvāṃ draṣṭum ahaṃ tathaiva tenaiva rūpeṇa caturbhujena sahastrabāho bhava viśvamūrte`
- **Ours (ortho):** `kirīṭinangadinancakrahastamicchāmitvāndraṣṭumahantathaivatenaivarūpeṇacaturbhujenasahasrabāhobhavaviśvamūrte`
- **GRETIL (ortho):** `kirīṭinangadinancakrahastanicchāmitvāndraṣṭumahantathaivatenaivarūpeṇacaturbhujenasahastrabāhobhavaviśvamūrte`

### 11.48 (GRETIL 11.48, sim=0.9909)
- **Ours:** `na vedayajñādhyayanairna dānai- / rna ca kriyābhirna tapobhirugraiḥ | / evaṃrūpaḥ śakya ahaṃ nṛloke / draṣṭuṃ tvadanyena kurupravīra`
- **GRETIL:** `na veda yajñādhyayanair na dānaiḥ na ca kriyābhir na tapobhir ugraiḥ evaṃrūpaḥ śakya ahaṃ nṛloke draṣṭuṃ tvadanyena kurupravīra`
- **Ours (ortho):** `navedayajñādhyayanairnadānairnacakriyābhirnatapobhirugraiḥevanrūpaḥśakyaahannṛlokedraṣṭuntvadanyenakurupravīra`
- **GRETIL (ortho):** `navedayajñādhyayanairnadānaiḥnacakriyābhirnatapobhirugraiḥevanrūpaḥśakyaahannṛlokedraṣṭuntvadanyenakurupravīra`

### 11.52 (GRETIL 11.52, sim=0.9947)
- **Ours:** `śrībhagavānuvāca / sudurdarśamidaṃ rūpaṃ dṛṣṭavānasi yanmama | / devā apyasya rūpasya nityaṃ darśanakāṅkṣiṇaḥ`
- **GRETIL:** `śrībhagavān uvāca sudurdarśam idaṃ rūpaṃ dṛṣṭvān asi yan mama devā apy asya rūpasya nityaṃ darśanakāṅkṣiṇaḥ`
- **Ours (ortho):** `śrībhagavānuvācasudurdarśamidanrūpandṛṣṭavānasiyanmamadevāapyasyarūpasyanityandarśanakānkṣiṇaḥ`
- **GRETIL (ortho):** `śrībhagavānuvācasudurdarśamidanrūpandṛṣṭvānasiyanmamadevāapyasyarūpasyanityandarśanakānkṣiṇaḥ`

### 12.1 (GRETIL 12.1, sim=0.8491)
- **Ours:** `arjuna uvāca / evaṃ satatayuktā ye bhaktāstvāṃ paryupāsate | / ye cāpyakṣaramavyaktaṃ teṣāṃ ke yogavittamāḥ`
- **GRETIL:** `XII. atha dvādaśodhyāyaḥ. (bhaktiyogaḥ) arjuna uvāca evaṃ satatayuktā ye bhaktās tvāṃ paryupāsate ye cāpy akṣaram avyaktaṃ teṣāṃ ke yogavittamāḥ`
- **Ours (ortho):** `arjunauvācaevansatatayuktāyebhaktāstvānparyupāsateyecāpyakṣaramavyaktanteṣānkeyogavittamāḥ`
- **GRETIL (ortho):** `xiiathadvādaśodhyāyaḥbhaktiyogaḥarjunauvācaevansatatayuktāyebhaktāstvānparyupāsateyecāpyakṣaramavyaktanteṣānkeyogavittamāḥ`

### 12.2 (GRETIL 12.2, sim=0.9889)
- **Ours:** `śrībhagavānuvāca / mayyāveśya mano ye māṃ nityayuktā upāsate | / śraddhayā parayopetāste me yuktatamā matāḥ`
- **GRETIL:** `śrībhagavān uvāca mayy āveśya mano ye māṃ nityayuktā upāsate śraddhayā parayopetāḥ te me yuktatamā matāḥ`
- **Ours (ortho):** `śrībhagavānuvācamayyāveśyamanoyemānnityayuktāupāsateśraddhayāparayopetāstemeyuktatamāmatāḥ`
- **GRETIL (ortho):** `śrībhagavānuvācamayyāveśyamanoyemānnityayuktāupāsateśraddhayāparayopetāḥtemeyuktatamāmatāḥ`

### 12.3 (GRETIL 12.3, sim=0.9759)
- **Ours:** `ye tvakṣaramanirdeśyamavyaktaṃ paryupāsate | / sarvatragamacintyaṃ ca kūṭasthamacalaṃ dhruvam`
- **GRETIL:** `ye tv akṣaram anirdeśyaṃ avyaktaṃ paryupāsate sarvatragam acintyaṃ ca kūṭasthaṃ acalaṃ dhruvam`
- **Ours (ortho):** `yetvakṣaramanirdeśyamavyaktanparyupāsatesarvatragamacintyancakūṭasthamacalandhruvam`
- **GRETIL (ortho):** `yetvakṣaramanirdeśyanavyaktanparyupāsatesarvatragamacintyancakūṭasthanacalandhruvam`

### 12.4 (GRETIL 12.4, sim=0.9877)
- **Ours:** `saṃniyamyendriyagrāmaṃ sarvatra samabuddhayaḥ | / te prāpnuvanti māmeva sarvabhūtahite ratāḥ`
- **GRETIL:** `saṃniyamyendriyagrāmaṃ sarvatra samabuddhayāḥ te prāpnuvanti mām eva sarvabhūtahite ratāḥ`
- **Ours (ortho):** `sanniyamyendriyagrāmansarvatrasamabuddhayaḥteprāpnuvantimāmevasarvabhūtahiteratāḥ`
- **GRETIL (ortho):** `sanniyamyendriyagrāmansarvatrasamabuddhayāḥteprāpnuvantimāmevasarvabhūtahiteratāḥ`

### 12.5 (GRETIL 12.5, sim=0.9873)
- **Ours:** `kleśo'dhikatarasteṣāmavyaktāsaktacetasām | / avyaktā hi gatirduḥkhaṃ dehavadbhiravāpyate`
- **GRETIL:** `kleśodhikataras teṣāṃ avyaktāsaktacetasām avyaktā hi gatir duḥkhaṃ dehavadbhir avāpyate`
- **Ours (ortho):** `kleśodhikatarasteṣāmavyaktāsaktacetasāmavyaktāhigatirduḥkhandehavadbhiravāpyate`
- **GRETIL (ortho):** `kleśodhikatarasteṣānavyaktāsaktacetasāmavyaktāhigatirduḥkhandehavadbhiravāpyate`

### 12.6 (GRETIL 12.6, sim=0.9867)
- **Ours:** `ye tu sarvāṇi karmāṇi mayi saṃnyasya matparāḥ | / ananyenaiva yogena māṃ dhyāyanta upāsate`
- **GRETIL:** `ye tu sarvāṇi karmāṇi mayi saṃnyasya matparaḥ ananyenaiva yogena māṃ dhyāyanta upāsate`
- **Ours (ortho):** `yetusarvāṇikarmāṇimayisannyasyamatparāḥananyenaivayogenamāndhyāyantaupāsate`
- **GRETIL (ortho):** `yetusarvāṇikarmāṇimayisannyasyamatparaḥananyenaivayogenamāndhyāyantaupāsate`

### 12.7 (GRETIL 12.7, sim=0.9870)
- **Ours:** `teṣāmahaṃ samuddhartā mṛtyusaṃsārasāgarāt | / bhavāmi nacirātpārtha mayyāveśitacetasām`
- **GRETIL:** `teṣāṃ ahaṃ samuddhartā mṛtyusaṃsārasāgarāt bhavāmi na cirāt pārtha mayy āveśitacetasām`
- **Ours (ortho):** `teṣāmahansamuddhartāmṛtyusansārasāgarātbhavāminacirātpārthamayyāveśitacetasām`
- **GRETIL (ortho):** `teṣānahansamuddhartāmṛtyusansārasāgarātbhavāminacirātpārthamayyāveśitacetasām`

### 12.9 (GRETIL 12.9, sim=0.9936)
- **Ours:** `atha cittaṃ samādhātuṃ na śaknoṣi mayi sthiram | / abhyāsayogena tato māmicchāptuṃ dhanaṃjaya`
- **GRETIL:** `atha cittaṃ samādhātuṃ na śaknoṣi mayi sthiram abhyāsayogena tato mām ichāptuṃ dhanaṃjaya`
- **Ours (ortho):** `athacittansamādhātunnaśaknoṣimayisthiramabhyāsayogenatatomāmicchāptundhananjaya`
- **GRETIL (ortho):** `athacittansamādhātunnaśaknoṣimayisthiramabhyāsayogenatatomāmichāptundhananjaya`

### 13.18 (GRETIL 13.19, sim=0.9877)
- **Ours:** `iti kṣetraṃ tathā jñānaṃ jñeyaṃ coktaṃ samāsataḥ | / madbhakta etadvijñāya madbhāvāyopapadyate`
- **GRETIL:** `iti kṣetraṃ tathā jñānaṃ jñeyaṃ coktaṃ sanāsataḥ madbhakta etad vijñāya madbhāvāyopapadyate`
- **Ours (ortho):** `itikṣetrantathājñānanjñeyancoktansamāsataḥmadbhaktaetadvijñāyamadbhāvāyopapadyate`
- **GRETIL (ortho):** `itikṣetrantathājñānanjñeyancoktansanāsataḥmadbhaktaetadvijñāyamadbhāvāyopapadyate`

### 13.19 (GRETIL 13.20, sim=0.9756)
- **Ours:** `prakṛtiṃ puruṣaṃ caiva viddhyanādī ubhāvapi | / vikārāṃśca guṇāṃścaiva viddhi prakṛtisaṃbhavān`
- **GRETIL:** `prakṛtiṃ puruṣaṃ caiva viddhy anādi ubhāv api vikārāñś ca guṇāṃś caiva viddhi prakṛtisaṃbhavān`
- **Ours (ortho):** `prakṛtinpuruṣancaivaviddhyanādīubhāvapivikārānścaguṇānścaivaviddhiprakṛtisanbhavān`
- **GRETIL (ortho):** `prakṛtinpuruṣancaivaviddhyanādiubhāvapivikārāñścaguṇānścaivaviddhiprakṛtisanbhavān`

### 13.20 (GRETIL 13.21, sim=0.9873)
- **Ours:** `kāryakaraṇakartṛtve hetuḥ prakṛtirucyate | / puruṣaḥ sukhaduḥkhānāṃ bhoktṛtve heturucyate`
- **GRETIL:** `kārya kāraṇa kartṛtve hetuḥ prakṛtir ucyate puruṣaḥ sukhaduḥkhānāṃ bhoktṛtve hetur ucyate`
- **Ours (ortho):** `kāryakaraṇakartṛtvehetuḥprakṛtirucyatepuruṣaḥsukhaduḥkhānānbhoktṛtveheturucyate`
- **GRETIL (ortho):** `kāryakāraṇakartṛtvehetuḥprakṛtirucyatepuruṣaḥsukhaduḥkhānānbhoktṛtveheturucyate`

### 14.1 (GRETIL 14.1, sim=0.8197)
- **Ours:** `śrībhagavānuvāca / paraṃ bhūyaḥ pravakṣyāmi jñānānāṃ jñānamuttamam | / yajjñātvā munayaḥ sarve parāṃ siddhimito gatāḥ`
- **GRETIL:** `XIV. atha caturdaśodhyāyaḥ. (guṇatrayavibhāgayogaḥ) śrībhagavān uvāca paraṃ bhūyaḥ pravakṣyāmi jñānānāṃ jñānam uttamam yaj jñātvā munayaḥ sarve parāṃ siddhim ito gatāḥ`
- **Ours (ortho):** `śrībhagavānuvācaparanbhūyaḥpravakṣyāmijñānānānjñānamuttamamyajjñātvāmunayaḥsarveparānsiddhimitogatāḥ`
- **GRETIL (ortho):** `xivathacaturdaśodhyāyaḥguṇatrayavibhāgayogaḥśrībhagavānuvācaparanbhūyaḥpravakṣyāmijñānānānjñānamuttamamyajjñātvāmunayaḥsarveparānsiddhimitogatāḥ`

### 14.18 (GRETIL 14.18, sim=0.9944)
- **Ours:** `ūrdhvaṃ gacchanti sattvasthā madhye tiṣṭhanti rājasāḥ | / jaghanyaguṇavṛttisthā adho gacchanti tāmasāḥ`
- **GRETIL:** `ūrdhvaṃ gacchanti sattvasthā madhye tiṣṭhanti rājasāḥ jaghanyaguṇavṛttisthā adho gacchhanti tāmasāḥ`
- **Ours (ortho):** `ūrdhvangacchantisattvasthāmadhyetiṣṭhantirājasāḥjaghanyaguṇavṛttisthāadhogacchantitāmasāḥ`
- **GRETIL (ortho):** `ūrdhvangacchantisattvasthāmadhyetiṣṭhantirājasāḥjaghanyaguṇavṛttisthāadhogacchhantitāmasāḥ`

### 14.19 (GRETIL 14.19, sim=0.9942)
- **Ours:** `nānyaṃ guṇebhyaḥ kartāraṃ yadā draṣṭānupaśyati | / guṇebhyaśca paraṃ vetti madbhāvaṃ so'dhigacchati`
- **GRETIL:** `nānyaṃ guṇebhyaḥ kartāraṃ yadā draṣṭānupaśyati guṇebhyaś ca paraṃ vetti madbhāvaṃ sodhigacchhati`
- **Ours (ortho):** `nānyanguṇebhyaḥkartāranyadādraṣṭānupaśyatiguṇebhyaścaparanvettimadbhāvansodhigacchati`
- **GRETIL (ortho):** `nānyanguṇebhyaḥkartāranyadādraṣṭānupaśyatiguṇebhyaścaparanvettimadbhāvansodhigacchhati`

### 14.22 (GRETIL 14.22, sim=0.9894)
- **Ours:** `śrībhagavānuvāca / prakāśaṃ ca pravṛttiṃ ca mohameva ca pāṇḍava | / na dveṣṭi saṃpravṛttāni na nivṛttāni kāṅkṣati`
- **GRETIL:** `śrībhagavān uvāca prakāśaṃ ca pravṛttiṃ ca moham eva ca pāṇḍava ta dveṣṭi saṃpravṛttāni na nivṛttāni kāṅkṣati`
- **Ours (ortho):** `śrībhagavānuvācaprakāśancapravṛttincamohamevacapānḍavanadveṣṭisanpravṛttāninanivṛttānikānkṣati`
- **GRETIL (ortho):** `śrībhagavānuvācaprakāśancapravṛttincamohamevacapānḍavatadveṣṭisanpravṛttāninanivṛttānikānkṣati`

### 15.1 (GRETIL 15.1, sim=0.8305)
- **Ours:** `śrībhagavānuvāca / ūrdhvamūlamadhaḥśākhamaśvatthaṃ prāhuravyayam | / chandāṃsi yasya parṇāni yastaṃ veda sa vedavit`
- **GRETIL:** `XV. atha pañcadaśodhyāyaḥ. (puruṣottamayogaḥ) śrībhagavān uvāca ūrdhvamūlam adhaḥśākham aśvatthaṃ prāhur avyam chandāṃsi yasya parṇāni yas taṃ veda sa vedavit`
- **Ours (ortho):** `śrībhagavānuvācaūrdhvamūlamadhaḥśākhamaśvatthanprāhuravyayamchandānsiyasyaparṇāniyastanvedasavedavit`
- **GRETIL (ortho):** `xvathapancadaśodhyāyaḥpuruṣottamayogaḥśrībhagavānuvācaūrdhvamūlamadhaḥśākhamaśvatthanprāhuravyamchandānsiyasyaparṇāniyastanvedasavedavit`

### 15.3 (GRETIL 15.3, sim=0.9910)
- **Ours:** `na rūpamasyeha tathopalabhyate / nānto na cādirna ca saṃpratiṣṭhā | / aśvatthamenaṃ suvirūḍhamūla- / masaṅgaśastreṇa dṛḍhena chittvā`
- **GRETIL:** `na rūpam asyeha tathopalabhyate nānto na cādir na ca saṃpratiṣṭhā aśvattham enaṃ suvirūḍhamūlaṃ asaṅgaśastreṇa dṛḍhena chittvā`
- **Ours (ortho):** `narūpamasyehatathopalabhyatenāntonacādirnacasanpratiṣṭhāaśvatthamenansuvirūḍhamūlamasangaśastreṇadṛḍhenachittvā`
- **GRETIL (ortho):** `narūpamasyehatathopalabhyatenāntonacādirnacasanpratiṣṭhāaśvatthamenansuvirūḍhamūlanasangaśastreṇadṛḍhenachittvā`

### 15.5 (GRETIL 15.5, sim=0.9873)
- **Ours:** `nirmānamohā jitasaṅgadoṣā / adhyātmanityā vinivṛttakāmāḥ | / dvandvairvimuktāḥ sukhaduḥkhasaṃjñai- / rgacchantyamūḍhāḥ padamavyayaṃ tat`
- **GRETIL:** `nirmānamohā jitasaṅgadoṣā adhyātmanityā vinivṛttakāmāḥ dvandvair vimuktāḥ sukhaduḥkhasaṃjñaiḥ gacchhanty amūḍhāḥ padam avyayaṃ tat`
- **Ours (ortho):** `nirmānamohājitasangadoṣāadhyātmanityāvinivṛttakāmāḥdvandvairvimuktāḥsukhaduḥkhasanjñairgacchantyamūḍhāḥpadamavyayantat`
- **GRETIL (ortho):** `nirmānamohājitasangadoṣāadhyātmanityāvinivṛttakāmāḥdvandvairvimuktāḥsukhaduḥkhasanjñaiḥgacchhantyamūḍhāḥpadamavyayantat`

### 15.8 (GRETIL 15.8, sim=0.9873)
- **Ours:** `śarīraṃ yadavāpnoti yaccāpyutkrāmatīśvaraḥ | / gṛhītvaitāni saṃyāti vāyurgandhānivāśayāt`
- **GRETIL:** `śarīraṃ yad avāpnoti yac cāpy utkrāmatīśvaraḥ gṛhitvaitāni saṃyāti vāyur gandhān ivāśayāt`
- **Ours (ortho):** `śarīranyadavāpnotiyaccāpyutkrāmatīśvaraḥgṛhītvaitānisanyātivāyurgandhānivāśayāt`
- **GRETIL (ortho):** `śarīranyadavāpnotiyaccāpyutkrāmatīśvaraḥgṛhitvaitānisanyātivāyurgandhānivāśayāt`

### 15.20 (GRETIL 15.20, sim=0.9877)
- **Ours:** `iti guhyatamaṃ śāstramidamuktaṃ mayānagha | / etadbuddhvā buddhimānsyātkṛtakṛtyaśca bhārata`
- **GRETIL:** `iti guhyatamaṃ śāstram idam uktaṃ mayānagha etat buddhvā buddhimān syāt kṛtakṛtyaś ca bhārata`
- **Ours (ortho):** `itiguhyatamanśāstramidamuktanmayānaghaetadbuddhvābuddhimānsyātkṛtakṛtyaścabhārata`
- **GRETIL (ortho):** `itiguhyatamanśāstramidamuktanmayānaghaetatbuddhvābuddhimānsyātkṛtakṛtyaścabhārata`

### 16.1 (GRETIL 16.1, sim=0.8112)
- **Ours:** `śrībhagavānuvāca / abhayaṃ sattvasaṃśuddhirjñānayogavyavasthitiḥ | / dānaṃ damaśca yajñaśca svādhyāyastapa ārjavam`
- **GRETIL:** `XVI. atha ṣoḍaśodhyāyaḥ. (daivāsurasaṃpadvibhāgayogaḥ) śrībhagavān uvāca abhayaṃ sattvasaṃśuddhir jñānayogavyavasthitiḥ dānaṃ damaś ca yajñaś ca svādhyāyas tapa ārjavam`
- **Ours (ortho):** `śrībhagavānuvācaabhayansattvasanśuddhirjñānayogavyavasthitiḥdānandamaścayajñaścasvādhyāyastapaārjavam`
- **GRETIL (ortho):** `xviathaṣoḍaśodhyāyaḥdaivāsurasanpadvibhāgayogaḥśrībhagavānuvācaabhayansattvasanśuddhirjñānayogavyavasthitiḥdānandamaścayajñaścasvādhyāyastapaārjavam`

### 16.14 (GRETIL 16.14, sim=0.9934)
- **Ours:** `asau mayā hataḥ śatrurhaniṣye cāparānapi | / īśvaro'hamahaṃ bhogī siddho'haṃ balavānsukhī`
- **GRETIL:** `asau mayā hataḥ śatrur haniṣye cāparān api īśvaro.aham ahaṃ bhogī siddhohaṃ balavān sukhī`
- **Ours (ortho):** `asaumayāhataḥśatrurhaniṣyecāparānapiīśvarohamahanbhogīsiddhohanbalavānsukhī`
- **GRETIL (ortho):** `asaumayāhataḥśatrurhaniṣyecāparānapiīśvaroahamahanbhogīsiddhohanbalavānsukhī`

### 16.19 (GRETIL 16.19, sim=0.9870)
- **Ours:** `tānahaṃ dviṣataḥ krūrānsaṃsāreṣu narādhamān | / kṣipāmyajasramaśubhānāsurīṣveva yoniṣu`
- **GRETIL:** `tān ahaṃ dviṣataḥ krurān saṃsāreṣu narādhamān kṣipāmy ajasram aśubhān āsurīṣv eva yoniṣu`
- **Ours (ortho):** `tānahandviṣataḥkrūrānsansāreṣunarādhamānkṣipāmyajasramaśubhānāsurīṣvevayoniṣu`
- **GRETIL (ortho):** `tānahandviṣataḥkrurānsansāreṣunarādhamānkṣipāmyajasramaśubhānāsurīṣvevayoniṣu`

### 17.1 (GRETIL 17.1, sim=0.7966)
- **Ours:** `arjuna uvāca / ye śāstravidhimutsṛjya yajante śraddhayānvitāḥ | / teṣāṃ niṣṭhā tu kā kṛṣṇa sattvamāho rajastamaḥ`
- **GRETIL:** `XVII. atha saptadaśodhyāyaḥ. (śraddhātrayavibhāgayogaḥ) arjuna uvāca ye śāstravidhim utsṛjya yajante śraddhayānvitāḥ teṣāṃ niṣṭhā tu kā kṛṣṇa sattvam āho rajas tamaḥ`
- **Ours (ortho):** `arjunauvācayeśāstravidhimutsṛjyayajanteśraddhayānvitāḥteṣānniṣṭhātukākṛṣṇasattvamāhorajastamaḥ`
- **GRETIL (ortho):** `xviiathasaptadaśodhyāyaḥśraddhātrayavibhāgayogaḥarjunauvācayeśāstravidhimutsṛjyayajanteśraddhayānvitāḥteṣānniṣṭhātukākṛṣṇasattvamāhorajastamaḥ`

### 17.4 (GRETIL 17.4, sim=0.9875)
- **Ours:** `yajante sāttvikā devānyakṣarakṣāṃsi rājasāḥ | / pretānbhūtagaṇāṃścānye yajante tāmasā janāḥ`
- **GRETIL:** `yajante sāttvikā devān yakṣarakṣāṃsi rājasāḥ pretān bhūtagaṇāñś cānye yajante tāmasā janāḥ`
- **Ours (ortho):** `yajantesāttvikādevānyakṣarakṣānsirājasāḥpretānbhūtagaṇānścānyeyajantetāmasājanāḥ`
- **GRETIL (ortho):** `yajantesāttvikādevānyakṣarakṣānsirājasāḥpretānbhūtagaṇāñścānyeyajantetāmasājanāḥ`

### 17.6 (GRETIL 17.6, sim=0.9884)
- **Ours:** `karśayantaḥ śarīrasthaṃ bhūtagrāmamacetasaḥ | / māṃ caivāntaḥśarīrasthaṃ tānviddhyāsuraniścayān`
- **GRETIL:** `karṣayantaḥ śarīrasthaṃ bhūtagrāmam acetasaḥ māṃ caivāntaḥśarīrasthaṃ tān viddhy āsuraniścayān`
- **Ours (ortho):** `karśayantaḥśarīrasthanbhūtagrāmamacetasaḥmāncaivāntaḥśarīrasthantānviddhyāsuraniścayān`
- **GRETIL (ortho):** `karṣayantaḥśarīrasthanbhūtagrāmamacetasaḥmāncaivāntaḥśarīrasthantānviddhyāsuraniścayān`

### 17.11 (GRETIL 17.11, sim=0.9870)
- **Ours:** `aphalākāṅkṣibhiryajño vidhidṛṣṭo ya ijyate | / yaṣṭavyameveti manaḥ samādhāya sa sāttvikaḥ`
- **GRETIL:** `aphalāṅkṣibhir yajño vidhidṛṣṭo ya ijyate yaṣṭavyam eveti manaḥ samādhāya sa sāttvikaḥ`
- **Ours (ortho):** `aphalākānkṣibhiryajñovidhidṛṣṭoyaijyateyaṣṭavyamevetimanaḥsamādhāyasasāttvikaḥ`
- **GRETIL (ortho):** `aphalānkṣibhiryajñovidhidṛṣṭoyaijyateyaṣṭavyamevetimanaḥsamādhāyasasāttvikaḥ`

### 17.21 (GRETIL 17.21, sim=0.9939)
- **Ours:** `yattu pratyupakārārthaṃ phalamuddiśya vā punaḥ | / dīyate ca parikliṣṭaṃ taddānaṃ rājasaṃ smṛtam`
- **GRETIL:** `yat tu prattyupakārārthaṃ phalam uddiśya vā punaḥ dīyate ca parikliṣṭaṃ tad dānaṃ rājasaṃ smṛtam`
- **Ours (ortho):** `yattupratyupakārārthanphalamuddiśyavāpunaḥdīyatecaparikliṣṭantaddānanrājasansmṛtam`
- **GRETIL (ortho):** `yattuprattyupakārārthanphalamuddiśyavāpunaḥdīyatecaparikliṣṭantaddānanrājasansmṛtam`

### 17.28 (GRETIL 17.28, sim=0.9873)
- **Ours:** `aśraddhayā hutaṃ dattaṃ tapastaptaṃ kṛtaṃ ca yat | / asadityucyate pārtha na ca tatpretya no iha`
- **GRETIL:** `aśraddhayā hutaṃ dattaṃ tapas taptaṃ kṛtaṃ ca yat asad ity ucyate pārtha na ca tat prepya no iha`
- **Ours (ortho):** `aśraddhayāhutandattantapastaptankṛtancayatasadityucyatepārthanacatatpretyanoiha`
- **GRETIL (ortho):** `aśraddhayāhutandattantapastaptankṛtancayatasadityucyatepārthanacatatprepyanoiha`

### 18.1 (GRETIL 18.1, sim=0.8093)
- **Ours:** `arjuna uvāca / saṃnyāsasya mahābāho tattvamicchāmi veditum | / tyāgasya ca hṛṣīkeśa pṛthakkeśiniṣūdana`
- **GRETIL:** `XVIII. athāṣṭādaśodhyāyaḥ. (mokṣasaṃnyāsayogaḥ) arjuna uvāca saṃnyāsasya mahābāho tattvam icchāmi veditum tyāgasya ca hṛṣīkeśa pṛthak keśiniṣūdana`
- **Ours (ortho):** `arjunauvācasannyāsasyamahābāhotattvamicchāmiveditumtyāgasyacahṛṣīkeśapṛthakkeśiniṣūdana`
- **GRETIL (ortho):** `xviiiathāṣṭādaśodhyāyaḥmokṣasannyāsayogaḥarjunauvācasannyāsasyamahābāhotattvamicchāmiveditumtyāgasyacahṛṣīkeśapṛthakkeśiniṣūdana`

### 18.17 (GRETIL 18.17, sim=0.9936)
- **Ours:** `yasya nāhaṃkṛto bhāvo buddhiryasya na lipyate | / hatvāpi sa imām̐llokānna hanti na nibadhyate`
- **GRETIL:** `yasya nāhaṃkṛto bhāvo buddhir yasya na lipyate hatvā.api sa imāṃl lokān na hanti na nibadhyate`
- **Ours (ortho):** `yasyanāhankṛtobhāvobuddhiryasyanalipyatehatvāpisaimānllokānnahantinanibadhyate`
- **GRETIL (ortho):** `yasyanāhankṛtobhāvobuddhiryasyanalipyatehatvāapisaimānllokānnahantinanibadhyate`

### 18.22 (GRETIL 18.22, sim=0.9811)
- **Ours:** `yattu kṛtsnavadekasminkārye saktamahaitukam | / atattvārthavadalpaṃ ca tattāmasamudāhṛtam`
- **GRETIL:** `yat tu kṛtsnavad ekasmin kārye saktam ahetukam atattvārthavad alpaṃ ca tat tāmasam udāhṛtam`
- **Ours (ortho):** `yattukṛtsnavadekasminkāryesaktamahaitukamatattvārthavadalpancatattāmasamudāhṛtam`
- **GRETIL (ortho):** `yattukṛtsnavadekasminkāryesaktamahetukamatattvārthavadalpancatattāmasamudāhṛtam`

### 18.25 (GRETIL 18.25, sim=0.9873)
- **Ours:** `anubandhaṃ kṣayaṃ hiṃsāmanavekṣya ca pauruṣam | / mohādārabhyate karma yattattāmasamucyate`
- **GRETIL:** `anubandhaṃ kṣayaṃ hiṃsām anapekṣya ca pauruṣam mohād ārabhyate karma yat tat tāmasam ucyate`
- **Ours (ortho):** `anubandhankṣayanhinsāmanavekṣyacapauruṣanmohādārabhyatekarmayattattāmasamucyate`
- **GRETIL (ortho):** `anubandhankṣayanhinsāmanapekṣyacapauruṣanmohādārabhyatekarmayattattāmasamucyate`

### 18.32 (GRETIL 18.32, sim=0.9875)
- **Ours:** `adharmaṃ dharmamiti yā manyate tamasāvṛtā | / sarvārthānviparītāṃśca buddhiḥ sā pārtha tāmasī`
- **GRETIL:** `adharmaṃ dharmam iti yā manyate tamasāvṛtā sarvārthān viparītāñś ca buddhiḥ sā pārtha tāmasī`
- **Ours (ortho):** `adharmandharmamitiyāmanyatetamasāvṛtāsarvārthānviparītānścabuddhiḥsāpārthatāmasī`
- **GRETIL (ortho):** `adharmandharmamitiyāmanyatetamasāvṛtāsarvārthānviparītāñścabuddhiḥsāpārthatāmasī`

### 18.36 (GRETIL 18.36, sim=0.9940)
- **Ours:** `sukhaṃ tvidānīṃ trividhaṃ śṛṇu me bharatarṣabha | / abhyāsādramate yatra duḥkhāntaṃ ca nigacchati`
- **GRETIL:** `sukhaṃ tv idānīṃ trividhaṃ śṛṇu me bharatarṣabha abhyāsād ramate yatra duḥkhāntaṃ ca nigacchhati`
- **Ours (ortho):** `sukhantvidānīntrividhanśṛṇumebharatarṣabhaabhyāsādramateyatraduḥkhāntancanigacchati`
- **GRETIL (ortho):** `sukhantvidānīntrividhanśṛṇumebharatarṣabhaabhyāsādramateyatraduḥkhāntancanigacchhati`

### 18.38 (GRETIL 18.38, sim=0.9870)
- **Ours:** `viṣayendriyasaṃyogādyattadagre'mṛtopamam | / pariṇāme viṣamiva tatsukhaṃ rājasaṃ smṛtam`
- **GRETIL:** `viṣayendriyasañyogād yat tad agremṛtopamam pariṇāme viṣam iva tat sukhaṃ rājasaṃ smṛtam`
- **Ours (ortho):** `viṣayendriyasanyogādyattadagremṛtopamanpariṇāmeviṣamivatatsukhanrājasansmṛtam`
- **GRETIL (ortho):** `viṣayendriyasañyogādyattadagremṛtopamanpariṇāmeviṣamivatatsukhanrājasansmṛtam`

### 18.47 (GRETIL 18.47, sim=0.9884)
- **Ours:** `śreyānsvadharmo viguṇaḥ paradharmātsvanuṣṭhitāt | / svabhāvaniyataṃ karma kurvannāpnoti kilbiṣam`
- **GRETIL:** `śreyān svadharmo viguṇaḥ paradharmot svanuṣṭhitāt svabhāvaniyataṃ karma kurvan nāpnoti kilbiṣam`
- **Ours (ortho):** `śreyānsvadharmoviguṇaḥparadharmātsvanuṣṭhitātsvabhāvaniyatankarmakurvannāpnotikilbiṣam`
- **GRETIL (ortho):** `śreyānsvadharmoviguṇaḥparadharmotsvanuṣṭhitātsvabhāvaniyatankarmakurvannāpnotikilbiṣam`

### 18.58 (GRETIL 18.58, sim=0.9878)
- **Ours:** `maccittaḥ sarvadurgāṇi matprasādāttariṣyasi | / atha cettvamahaṃkārānna śroṣyasi vinaṅkṣyasi`
- **GRETIL:** `maccittaḥ sarvadurgāṇi matprasādat tariṣyasi atha cet tvam ahaṃkārān na śroṣyasi vinaṅkṣyasi`
- **Ours (ortho):** `maccittaḥsarvadurgāṇimatprasādāttariṣyasiathacettvamahankārānnaśroṣyasivinankṣyasi`
- **GRETIL (ortho):** `maccittaḥsarvadurgāṇimatprasādattariṣyasiathacettvamahankārānnaśroṣyasivinankṣyasi`

### 18.66 (GRETIL 18.66, sim=0.9877)
- **Ours:** `sarvadharmānparityajya māmekaṃ śaraṇaṃ vraja | / ahaṃ tvāṃ sarvapāpebhyo mokṣayiṣyāmi mā śucaḥ`
- **GRETIL:** `sarvadharmān parityajya mām ekaṃ śaraṇaṃ vraja ahaṃ tvā sarvapāpebhyo mokṣyayiṣyāmi mā śucaḥ`
- **Ours (ortho):** `sarvadharmānparityajyamāmekanśaraṇanvrajaahantvānsarvapāpebhyomokṣayiṣyāmimāśucaḥ`
- **GRETIL (ortho):** `sarvadharmānparityajyamāmekanśaraṇanvrajaahantvāsarvapāpebhyomokṣyayiṣyāmimāśucaḥ`

### 18.68 (GRETIL 18.68, sim=0.9881)
- **Ours:** `ya imaṃ paramaṃ guhyaṃ madbhakteṣvabhidhāsyati | / bhaktiṃ mayi parāṃ kṛtvā māmevaiṣyatyasaṃśayaḥ`
- **GRETIL:** `ya idaṃ paramaṃ guhyaṃ madbhakteṣv abhidhāsyati bhaktiṃ mayi parāṃ kṛtvā mām evaiṣyaty asaṃśayaḥ`
- **Ours (ortho):** `yaimanparamanguhyanmadbhakteṣvabhidhāsyatibhaktinmayiparānkṛtvāmāmevaiṣyatyasanśayaḥ`
- **GRETIL (ortho):** `yaidanparamanguhyanmadbhakteṣvabhidhāsyatibhaktinmayiparānkṛtvāmāmevaiṣyatyasanśayaḥ`

## Strict-Only Nasal / Candrabindu Spelling Differences (39)

| Verse | Ours (strict) | GRETIL (strict) |
|---|---|---|
| 1.1 | `dhṛtarāṣṭrauvācadharmakṣetrekurukṣetresamavetāyuyutsavaḥmāmakāḥpāṇḍavāścaivakimakurvatasaṃjaya` | `dhṛtarāṣṭrauvācadharmakṣetrekurukṣetresamavetāyuyutsavaḥmāmakāḥpāṇḍavāścaivakimakurvatasañjaya` |
| 1.2 | `sañjayauvācadṛṣṭvātupāṇḍavānīkaṃvyūḍhaṃduryodhanastadāācāryamupasaṃgamyarājāvacanamabravīt` | `sañjayauvācadṛṣṭvātupāṇḍavānīkaṃvyūḍhaṃduryodhanastadāācāryamupasaṅgamyarājāvacanamabravīt` |
| 1.8 | `bhavānbhīṣmaścakarṇaścakṛpaścasamitiṃjayaḥaśvatthāmāvikarṇaścasaumadattistathaivaca` | `bhavānbhīṣmaścakarṇaścakṛpaścasamitiñjayaḥaśvatthāmāvikarṇaścasaumadattistathaivaca` |
| 1.29 | `sīdantimamagātrāṇimukhaṃcapariśuṣyativepathuścaśarīremeromaharṣaścajāyate` | `sīdantimamagātrāṇimukhañcapariśuṣyativepathuścaśarīremeromaharṣaścajāyate` |
| 1.34 | `ācāryāḥpitaraḥputrāstathaivacapitāmahāḥmātulāḥśvaśurāḥpautrāḥśyālāḥsaṃbandhinastathā` | `ācāryāḥpitaraḥputrāstathaivacapitāmahāḥmātulāḥśvaśurāḥpautrāḥśyālāḥsambandhinastathā` |
| 1.41 | `adharmābhibhavātkṛṣṇapraduṣyantikulastriyaḥstrīṣuduṣṭāsuvārṣṇeyajāyatevarṇasaṃkaraḥ` | `adharmābhibhavātkṛṣṇapraduṣyantikulastriyaḥstrīṣuduṣṭāsuvārṣṇeyajāyatevarṇasaṅkaraḥ` |
| 1.42 | `saṃkaronarakāyaivakulaghnānāṃkulasyacapatantipitarohyeṣāṃluptapiṇḍodakakriyāḥ` | `saṅkaronarakāyaivakulaghnānāṃkulasyacapatantipitarohyeṣāṃluptapiṇḍodakakriyāḥ` |
| 1.43 | `doṣairetaiḥkulaghnānāṃvarṇasaṃkarakārakaiḥutsādyantejātidharmāḥkuladharmāścaśāśvatāḥ` | `doṣairetaiḥkulaghnānāṃvarṇasaṅkarakārakaiḥutsādyantejātidharmāḥkuladharmāścaśāśvatāḥ` |
| 2.3 | `klaibyaṃmāsmagamaḥpārthanaitattvayyupapadyatekṣudraṃhṛdayadaurbalyaṃtyaktvottiṣṭhaparantapa` | `klaibyaṃmāsmagamaḥpārthanaitattvayyupapadyatekṣudraṃhṛdayadaurbalyaṃtyaktvottiṣṭhaparaṃtapa` |
| 2.7 | `kārpaṇyadoṣopahatasvabhāvaḥpṛcchāmitvāṃdharmasammūḍhacetāḥyacchreyaḥsyānniścitaṃbrūhitanmeśiṣyastehaṃśādhimāṃtvāṃprapannam` | `kārpaṇyadoṣopahatasvabhāvaḥpṛcchāmitvāṃdharmasaṃmūḍhacetāḥyacchreyaḥsyānniścitaṃbrūhitanmeśiṣyastehaṃśādhimāṃtvāṃprapannam` |
| 2.34 | `akīrtiṃcāpibhūtānikathayiṣyantitevyayāmsambhāvitasyacākīrtirmaraṇādatiricyate` | `akīrtiṃcāpibhūtānikathayiṣyantitevyayāmsaṃbhāvitasyacākīrtirmaraṇādatiricyate` |
| 2.39 | `eṣātebhihitāsāṃkhyebuddhiryogetvimāṃśṛṇubuddhyāyuktoyayāpārthakarmabandhaṃprahāsyasi` | `eṣātebhihitāsāṅkhyebuddhiryogetvimāṃśṛṇubuddhyāyuktoyayāpārthakarmabandhaṃprahāsyasi` |
| 2.48 | `yogasthaḥkurukarmāṇisaṅgaṃtyaktvādhanaṃjayasiddhyasiddhyoḥsamobhūtvāsamatvaṃyogaucyate` | `yogasthaḥkurukarmāṇisaṅgaṃtyaktvādhanañjayasiddhyasiddhyoḥsamobhūtvāsamatvaṃyogaucyate` |
| 2.49 | `dūreṇahyavaraṃkarmabuddhiyogāddhanaṃjayabuddhauśaraṇamanvicchakṛpaṇāḥphalahetavaḥ` | `dūreṇahyavaraṃkarmabuddhiyogāddhanañjayabuddhauśaraṇamanvicchakṛpaṇāḥphalahetavaḥ` |
| 2.62 | `dhyāyatoviṣayānpuṃsaḥsaṅgasteṣūpajāyatesaṅgātsaṃjāyatekāmaḥkāmātkrodhobhijāyate` | `dhyāyatoviṣayānpuṃsaḥsaṅgasteṣūpajāyatesaṅgātsañjāyatekāmaḥkāmātkrodhobhijāyate` |
| 3.3 | `śrībhagavānuvācalokesmindvividhāniṣṭhāpurāproktāmayānaghajñānayogenasāṃkhyānāṃkarmayogenayoginām` | `śrībhagavānuvācalokesmindvividhāniṣṭhāpurāproktāmayānaghajñānayogenasāṅkhyānāṃkarmayogenayoginām` |
| 3.14 | `annādbhavantibhūtāniparjanyādannasambhavaḥyajñādbhavatiparjanyoyajñaḥkarmasamudbhavaḥ` | `annādbhavantibhūtāniparjanyādannasaṃbhavaḥyajñādbhavatiparjanyoyajñaḥkarmasamudbhavaḥ` |
| 3.17 | `yastvātmaratirevasyādātmatṛptaścamānavaḥātmanyevacasantuṣṭastasyakāryaṃnavidyate` | `yastvātmaratirevasyādātmatṛptaścamānavaḥātmanyevacasaṃtuṣṭastasyakāryaṃnavidyate` |
| 3.26 | `nabuddhibhedaṃjanayedajñānāṃkarmasaṅgināmjoṣayetsarvakarmāṇividvānyuktaḥsamācaran` | `nabuddhibhedaṃjanayedajñānāṃkarmasaṃgināmjoṣayetsarvakarmāṇividvānyuktaḥsamācaran` |
| 4.2 | `evaṃparamparāprāptamimaṃrājarṣayoviduḥsakālenehamahatāyogonaṣṭaḥparantapa` | `evaṃparamparāprāptamimaṃrājarṣayoviduḥsakālenehamahatāyogonaṣṭaḥparaṃtapa` |
| 4.5 | `śrībhagavānuvācabahūnimevyatītānijanmānitavacārjunatānyahaṃvedasarvāṇinatvaṃvetthaparantapa` | `śrībhagavānuvācabahūnimevyatītānijanmānitavacārjunatānyahaṃvedasarvāṇinatvaṃvetthaparaṃtapa` |
| 4.8 | `paritrāṇāyasādhūnāṃvināśāyacaduṣkṛtāmdharmasaṃsthāpanārthāyasambhavāmiyugeyuge` | `paritrāṇāyasādhūnāṃvināśāyacaduṣkṛtāmdharmasaṃsthāpanārthāyasaṃbhavāmiyugeyuge` |
| 4.12 | `kāṅkṣantaḥkarmaṇāṃsiddhiṃyajantaihadevatāḥkṣipraṃhimānuṣelokesiddhirbhavatikarmajā` | `kāṃkṣantaḥkarmaṇāṃsiddhiṃyajantaihadevatāḥkṣipraṃhimānuṣelokesiddhirbhavatikarmajā` |
| 4.33 | `śreyāndravyamayādyajñājjñānayajñaḥparantapasarvaṃkarmākhilaṃpārthajñāneparisamāpyate` | `śreyāndravyamayādyajñājjñānayajñaḥparaṃtapasarvaṃkarmākhilaṃpārthajñāneparisamāpyate` |
| 4.36 | `apicedasipāpebhyaḥsarvebhyaḥpāpakṛttamaḥsarvaṃjñānaplavenaivavṛjinaṃsantariṣyasi` | `apicedasipāpebhyaḥsarvebhyaḥpāpakṛttamaḥsarvaṃjñānaplavenaivavṛjinaṃsaṃtariṣyasi` |
| 4.39 | `śraddhāvām̐llabhatejñānaṃtatparaḥsaṃyatendriyaḥjñānaṃlabdhvāparāṃśāntimacireṇādhigacchati` | `śraddhāvāṃllabhatejñānaṃtatparaḥsaṃyatendriyaḥjñānaṃlabdhvāparāṃśāntimacireṇādhigacchati` |
| 6.13 | `samaṃkāyaśirogrīvaṃdhārayannacalaṃsthiraḥsamprekṣyanāsikāgraṃsvaṃdiśaścānavalokayan` | `samaṃkāyaśirogrīvaṃdhārayannacalaṃsthiraḥsaṃprekṣyanāsikāgraṃsvaṃdiśaścānavalokayan` |
| 6.24 | `saṃkalpaprabhavānkāmāṃstyaktvāsarvānaśeṣataḥmanasaivendriyagrāmaṃviniyamyasamantataḥ` | `saṅkalpaprabhavānkāmāṃstyaktvāsarvānaśeṣataḥmanasaivendriyagrāmaṃviniyamyasamantataḥ` |
| 7.27 | `icchādveṣasamutthenadvandvamohenabhāratasarvabhūtānisaṃmohaṃsargeyāntiparantapa` | `icchādveṣasamutthenadvandvamohenabhāratasarvabhūtānisaṃmohaṃsargeyāntiparaṃtapa` |
| 9.3 | `aśraddadhānāḥpuruṣādharmasyāsyaparantapaaprāpyamāṃnivartantemṛtyusaṃsāravartmani` | `aśraddadhānāḥpuruṣādharmasyāsyaparaṃtapaaprāpyamāṃnivartantemṛtyusaṃsāravartmani` |
| 10.40 | `nāntostimamadivyānāṃvibhūtīnāṃparantapaeṣatūddeśataḥproktovibhūtervistaromayā` | `nāntostimamadivyānāṃvibhūtīnāṃparaṃtapaeṣatūddeśataḥproktovibhūtervistaromayā` |
| 11.25 | `daṃṣṭrākarālānicatemukhānidṛṣṭvaivakālānalasannibhānidiśonajānenalabhecaśarmaprasīdadeveśajagannivāsa` | `daṃṣṭrākarālānicatemukhānidṛṣṭvaivakālānalasaṃnibhānidiśonajānenalabhecaśarmaprasīdadeveśajagannivāsa` |
| 12.19 | `tulyanindāstutirmaunīsantuṣṭoyenakenacitaniketaḥsthiramatirbhaktimānmepriyonaraḥ` | `tulyanindāstutirmaunīsaṃtuṣṭoyenakenacitaniketaḥsthiramatirbhaktimānmepriyonaraḥ` |
| 14.5 | `sattvaṃrajastamaitiguṇāḥprakṛtisaṃbhavāḥnibadhnantimahābāhodehedehinamavyayam` | `sattvaṃrajastamaitiguṇāḥprakṛtisambhavāḥnibadhnantimahābāhodehedehinamavyayam` |
| 16.12 | `āśāpāśaśatairbaddhāḥkāmakrodhaparāyaṇāḥīhantekāmabhogārthamanyāyenārthasañcayān` | `āśāpāśaśatairbaddhāḥkāmakrodhaparāyaṇāḥīhantekāmabhogārthamanyāyenārthasaṃcayān` |
| 17.25 | `tadityanabhisandhāyaphalaṃyajñatapaḥkriyāḥdānakriyāścavividhāḥkriyantemokṣakāṅkṣibhiḥ` | `tadityanabhisaṃdhāyaphalaṃyajñatapaḥkriyāḥdānakriyāścavividhāḥkriyantemokṣakāṅkṣibhiḥ` |
| 18.41 | `brāhmaṇakṣatriyaviśāṃśūdrāṇāṃcaparantapakarmāṇipravibhaktānisvabhāvaprabhavairguṇaiḥ` | `brāhmaṇakṣatriyaviśāṃśūdrāṇāṃcaparaṃtapakarmāṇipravibhaktānisvabhāvaprabhavairguṇaiḥ` |
| 18.71 | `śraddhāvānanasūyaścaśṛṇuyādapiyonaraḥsopimuktaḥśubhām̐llokānprāpnuyātpuṇyakarmaṇām` | `śraddhāvānanasūyaścaśṛṇuyādapiyonaraḥsopimuktaḥśubhāṃllokānprāpnuyātpuṇyakarmaṇām` |
| 18.73 | `arjunauvācanaṣṭomohaḥsmṛtirlabdhātvatprasādānmayācyutasthitosmigatasandehaḥkariṣyevacanaṃtava` | `arjunauvācanaṣṭomohaḥsmṛtirlabdhātvatprasādānmayācyutasthitosmigatasaṃdehaḥkariṣyevacanaṃtava` |
