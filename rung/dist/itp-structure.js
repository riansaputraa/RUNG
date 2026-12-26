// Incomplete sentences followed by four underlined segments in reading order.
const itpStructure=`
A thin layer of dust ____ the instruments in the abandoned laboratory.|covered|covering|to cover|the cover of|Subjek tunggal a thin layer memerlukan predikat. Covered adalah verba lampau yang lengkap.
Because of its narrow entrance, the bay is ____ from strong ocean currents.|protected|protecting|protection|protects|Teluk menerima perlindungan. Is diikuti past participle protected dalam bentuk pasif.
The research team will publish its findings as soon as the final samples ____.|arrive|will arrive|arriving|arrival|Klausa waktu dengan as soon as untuk peristiwa mendatang memakai simple present. Samples berbentuk jamak.
Among the objects recovered from the shipwreck ____ three copper lamps.|were|was|there was|having been|Keterangan tempat mendahului predikat. Subjek sesungguhnya adalah three copper lamps sehingga verbanya were.
The telescope is compact enough ____ in a small backpack.|to fit|that fits|fitting|it fits|Pola adjective + enough diikuti infinitif untuk menyatakan kemampuan atau kecukupan.
The village, ____ the two rivers meet, once served as a trading post.|where|which|whose|that|Klausa tambahan menjelaskan lokasi pertemuan dua sungai. Where mewakili keterangan tempat.
____ the steep climb, the entire group reached the summit before noon.|Despite|Although|Even though|Whereas|The steep climb merupakan frasa nomina. Despite bisa langsung mendahuluinya.
The more accurately a clock measures time, ____ it is for navigation.|the more useful|more useful than|as useful|most useful|Dua perubahan yang berhubungan dinyatakan dengan the + comparative pada kedua klausa.
Not until the last page ____ the identity of the narrator.|does the author reveal|the author reveals|the author does reveal|revealing the author|Keterangan negatif not until di awal memicu inversi auxiliary dan subjek. Setelah does digunakan reveal.
The dye extracted from these roots is similar in color to ____ from the bark.|that obtained|those obtained|obtaining|it obtains|That menggantikan dye yang tidak dapat dihitung. Obtained menjelaskan pewarna yang diperoleh dari kulit kayu.
A committee recommended that the old railway station ____ as a public library.|be preserved|is preserving|preserves|being preserved|Klausa sesudah recommended that memakai bentuk dasar. Stasiun menerima tindakan sehingga digunakan be preserved.
____ several months mapping the coast, the cartographers were able to correct the chart.|Having spent|Have spent|Were spending|To have been spent|Having spent menyatakan tindakan yang sudah selesai sebelum para kartografer memperbaiki peta.
The rate ____ moisture escapes from a leaf depends partly on the surrounding air.|at which|what|whose|that it|Frasa dasarnya adalah at a certain rate. Dalam klausa relatif, at mendahului which.
If the storeroom had been kept dry, the seeds ____ their ability to germinate.|would have retained|would retaining|will have retained|had been retaining|Pengandaian masa lalu yang tidak terjadi memakai if + past perfect dan would have + past participle.
____ enables the young birds to recognize the call remains uncertain.|What|That which it|Whether does it|Which it|What berperan sebagai subjek enables. Seluruh klausa What enables ... menjadi subjek remains uncertain.
`;
const itpErrors=`
The [collection] of antique maps [are] stored [in] a room [with] controlled humidity.|B|Inti subjeknya collection, jadi are harus diganti is.
Each student received a [differently] [set] of [instructions] [yesterday].|A|Set adalah nomina. Gunakan kata sifat different untuk menerangkannya.
The new footbridge [allows] pedestrians [cross] the [canal] [safely].|B|Pola allow someone to do something memerlukan to cross.
[Many] of the [equipment] in this workshop [was donated] by [local] businesses.|A|Equipment tidak dapat dihitung. Gunakan much of the equipment.
Both the director and the assistants [was] [present] at the [official] [opening].|A|Both ... and ... menggabungkan dua subjek dan memerlukan were.
Researchers [have observed] the colony [since] [more than] twenty [years].|B|Twenty years merupakan durasi. Gunakan for, sedangkan since mendahului titik awal.
When water [freezes], [their] [volume] [increases].|B|Water dirujuk dengan kata kepemilikan tunggal its.
The [first] edition [of] the dictionary [was publish] [in] a small coastal town.|C|Bentuk pasif adalah was published. Setelah was diperlukan past participle.
[Unlike] [their] larger relatives, these insects [can] [survives] without food for weeks.|D|Modal can diikuti verba dasar survive.
The [results] were [so] [surprisingly] that the researchers [repeated] the experiment.|C|Kata sifat surprising menerangkan results setelah were. Surprisingly adalah adverbia.
The architect was interested in [design] [buildings] that [used] [less] energy.|A|Sesudah preposisi in, kegiatan dinyatakan dengan gerund designing.
[Although] the roads [were] narrow, [but] the buses arrived [on time].|C|Although sudah menghubungkan kedua klausa. Hapus but.
The number of [visitors] to the botanical garden [have risen] [steadily] [since] June.|B|The number adalah inti subjek tunggal. Gunakan has risen.
A dolphin [uses] sound [to locate] prey and [avoiding] obstacles [in] dark water.|C|Dua tujuan harus sejajar. To pada to locate juga berlaku untuk avoid.
[The] satellite [travels] around [Earth] once every ninety [minute].|D|Ninety menyatakan jumlah jamak sehingga minute harus menjadi minutes.
[In] the [past] decade, scientists [have discovered] several new [specie] of frogs.|D|Species memiliki bentuk tunggal dan jamak yang sama. Specie bukan istilah untuk jenis makhluk hidup.
The [farther] the boat [moved] from [shore], the [faint] the lights became.|D|Perbandingan berpasangan membutuhkan bentuk komparatif fainter.
The [woman] [which] designed the fountain [also] planned the [surrounding] gardens.|B|Untuk orang, subjek klausa relatif memakai who atau that.
[Having finished] the survey, the team [began] [to analyze] the data it [had collect].|D|Past perfect dibentuk dengan had collected.
[Neither] the tools [nor] the spare battery [were] included [in] the package.|C|Pada neither ... nor ..., subjek yang paling dekat adalah the spare battery. Gunakan was.
The fossils found near the cliff are [considerable] [older] [than] those in the [valley].|A|Older membutuhkan adverbia penguat considerably.
[By] the time the [guests] arrived, the chef [has already prepared] all the [dishes].|C|Persiapan mendahului peristiwa lampau arrived sehingga digunakan had already prepared.
The [municipal] library is [one] of the [few] public [building] open on Sundays.|D|One of the few memilih satu dari beberapa bangunan, sehingga bentuknya buildings.
The report [explains] how [does the device work] and [why] it consumes so [little] power.|B|Pertanyaan tidak langsung memakai urutan pernyataan how the device works.
[Because of] the samples [were contaminated], the experiment [had to be] repeated [twice].|A|Klausa lengkap the samples were contaminated memerlukan because tanpa of.
`;
