type Product={id:string,name:string,inStock:boolean,url:string}
const stock:Record<string,Product>={}
const hosts:string[]=[]
export function product(id:string,items=stock,allowed=hosts){
  const item=items[id]
  if(!item?.inStock||item.id!==id||!item.name)return
  try{
    const url=new URL(item.url)
    if(url.protocol==='https:'&&!url.username&&!url.password&&allowed.includes(url.hostname))return item
  }catch{ return }
}
