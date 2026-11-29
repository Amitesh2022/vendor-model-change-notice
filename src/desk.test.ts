import {expect,it} from 'vitest'
import {fresh,select,toDraft,evidenceCsv,categories,stages} from './desk'
const sample=(id:string,title:string,category:string,due:string)=>({...fresh(),id,title,category,due,owner:'Desk lead'})
it('filters by owner and category and sorts the matching results by deadline',()=>{
 const rows=[sample('1','Late',categories[0],'2027-02-20'),sample('2','Early',categories[0],'2027-02-01'),sample('3','Other',categories[1],'2027-01-01')]
 expect(select(rows,' desk lead ',categories[0],'due').map(r=>r.id)).toEqual(['2','1'])
 expect(select(rows,'missing','','title')).toEqual([])
 expect(select(rows,'',categories[0],'title').map(r=>r.id)).toEqual(['2','1'])
})
it('rejects blank draft fields and trims fields going to the API',()=>{
 expect(()=>toDraft(fresh())).toThrow('Complete every field')
 const input={...fresh(),title:'  Test run ',owner:'Example team',context:"CHANGE-27",due:'2027-02-10',notes:'Verified',amount:3}
 expect(toDraft(input).title).toBe('Test run')
 expect(()=>toDraft({...input,amount:81})).toThrow('whole number')
 expect(()=>toDraft({...input,stage:stages[2],amount:0})).toThrow('Describe the decision and the evidence before completing this record.')
 expect(()=>toDraft({...input,stage:stages[2],amount:2})).toThrow('Collect all team acknowledgements before accepting the change.')
 expect(toDraft({...input,stage:stages[2],amount:0,notes:'Support and vendor operations confirmed the sample release and agreed the staged rollout.'}).stage).toBe(stages[2])
 expect(()=>toDraft({...input,stage:stages[0]+'?'})).toThrow('available')
})
it('exports only completed evidence and protects spreadsheet cells',()=>{
 const row={...sample('7','+review',categories[0],'2027-02-01'),stage:stages[2],notes:'Follow up, then say "done".'}
 const csv=evidenceCsv([row,sample('8','Unfinished',categories[1],'2027-02-02')])
 expect(csv).toContain('"\'+review"')
 expect(csv).toContain('Follow up, then say ""done"".')
 expect(csv).not.toContain('Unfinished')
})
