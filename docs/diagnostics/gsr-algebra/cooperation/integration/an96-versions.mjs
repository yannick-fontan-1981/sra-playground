const runs = {
  AN228c: {
    sha: 'a1080830693074ab978088c2a6eb863c71def346',
    run: '50862014682',
    matched: true,
    baseline: 'AN228b',
  },
  AN228b: {
    sha: '08fb7f1f718b647146f9c462a168c2fcec7d49b4',
    run: '50855510815',
    matched: true,
    baseline: 'AN216b',
  },
  AN216b: {
    sha: '1a4f48a0694e4139c71a6c01fb7dc5b45d05a2fd',
    run: '50845954675',
    matched: true,
    baseline: 'AN204',
  },
  AN216: {
    sha: 'd2cf9307274be95230f2bf9a8f1ced8f6861d089',
    run: '50844192273',
    matched: true,
    baseline: 'AN204',
  },
  AN204: {
    sha: 'e25b5e7cf9e664237400174e8539573274a5554f',
    run: '50839089576',
    matched: true,
    baseline: 'AN192',
  },
  AN192: {
    sha: '0117487cfdf8907cc34f5f1c479561feb8d199f4',
    run: '50831102087',
    matched: true,
    baseline: 'AN168b',
  },
  AN168b: {
    sha: '04da8473f37c421b714cbcf124a1d82cea9b07b9',
    run: '50822870465',
    matched: true,
    baseline: 'AN144',
  },
  AN168: {
    sha: 'd5658e0bbda31c23cfc3ba9992832bbd29214068',
    run: '50821912075',
    matched: true,
    baseline: 'AN144',
  },
  AN144: {
    sha: 'd07e0d2ab8a41ae72965c2fc9624b626ab66f791',
    run: '50815960836',
    matched: true,
    baseline: 'AN120c',
  },
  AN120c: {
    sha: '0cbc2ae5ab616bbf97c0fc794a78abbe886cf875',
    run: '50805850811',
    matched: true,
    baseline: 'AN96c',
  },
  AN120b: {
    sha: '3cfa94038b80d2a48055cd5c262324bc8fa7b703',
    run: '50805047280',
    matched: true,
    baseline: 'AN96c',
  },
  AN120: {
    sha: '55c1c1746cb9c27df9795154052f48fbce91e10b',
    run: '50804269360',
    matched: true,
    baseline: 'AN96c',
  },
  AN96: { sha: 'f8c0d22319c050c5463735d748405d5b71f9f99a', run: '50796614949', matched: false },
  AN96b: { sha: '59baf473af69134eee917dd4fa5999e33c647628', run: '50797873317', matched: true },
  AN96c: { sha: '16da03b8c9bf6c606bad6a048b1fbaf78ac6b49b', run: '50799108636', matched: true },
};
export function version(id) {
  if (!Object.hasOwn(runs, id)) throw Error('Unknown version ' + id);
  return runs[id];
}
