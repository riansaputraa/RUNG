// Local reference shelf. Keep the order aligned with the bibliography in library.js.
folders.push(
  ['Basic English','https://drive.google.com/drive/folders/14Tb6ynJBuz6HXKJ1mlUoRjaEF48gCvz-'],
  ['Cara Vocab','https://drive.google.com/drive/folders/1Lnp7r8H_tWiLY7Ik1D4d2oNWJLNMR9Tm'],
  ['TOEFL–IELTS','https://drive.google.com/drive/folders/1saQydLQu1YPb3onE2UMjUbG84P-8tubS']
);
[
  '15IwS7GqLMww-yYy2gYgia4TE3RGil6jL',
  '10b96nRTyyg6C2FDFkfgRsts1XI339oMF',
  '1oXXshUBj-pgihLofcw7ScCrg1Y3VJdhj',
  '1uYbjBJNcexXxEpckCd9jM3pFh_jJLgdm',
  '1871EoHRL3EO3gmfzIndFV3cba0P0H1XY',
  '1X3_OQ6WhNa9_IRS9LLJe7q7oI-40C4CK',
  '1E07iwoyaL2JW8q-PpicWCUu7IMQYEh_7',
  '1w3TfCE3CVaa82lpqLahicWDGpyoxfwNb',
  '1I1ysTtrWYsQLpJMLRVgMe3u6wUC4mqXf',
  '1GDBsQxcS7rHLIDdcBrxwORQWZ7gdxbcA',
  '1ucxtiuhD9MS_zMOw7EEEGNInzdVHGx8k',
  '1orSgPTT7oi7P7OW5A47m-ihCApkE9suE',
  '13fZWvRtD2RbTTB2sP2H4XuuBzpk2j3f5',
  '19TLKFGSF1DvlRmWpHvKGVy52IU7hf0xJ'
].forEach((id,index)=>{
  books[index].id=id;
  books[index].url='https://drive.google.com/file/d/'+id+'/view';
});
