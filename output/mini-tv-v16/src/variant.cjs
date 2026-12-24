const sku = process.argv[2]
if (!['SLA','FDM'].includes(sku)) throw Error('Expected SLA or FDM')
const label = sku === 'FDM' ? 'FDM螺钉版' : '树脂加强版'
module.exports = {sku, label, html: '../kit/'+sku+'/白色小电视-V16-'+sku+'-'+label+'.html'}
