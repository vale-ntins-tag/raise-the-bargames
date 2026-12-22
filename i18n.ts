import {createContext,useContext} from 'react';
import {de} from './de';

export type Language='en'|'de';
export type Text=string|{en:string;de:string};
type Value=Text|number|null|undefined;
const preference='raise-the-bargames.language';
export const LanguageContext=createContext<Language>('en');
export const useText=()=>{const lang=useContext(LanguageContext);return (text:Text)=>local(text,lang);};
export function readLanguage():Language{
 try{return localStorage.getItem(preference)==='de'?'de':'en';}catch{return 'en';}
}
export function rememberLanguage(lang:Language){
 try{localStorage.setItem(preference,lang);}catch{/* The switch still works in this tab. */}
}
export const local=(value:Value,lang:Language='en'):string=>value&&typeof value==='object'?value[lang]:String(value??'');
// Build both versions from the same variables so a switch never needs to replay a move or reroll a bot.
export function m(message:string,...args:Value[]):Text{
 const format=(lang:Language)=>{
  const pattern=lang==='de'&&Object.prototype.hasOwnProperty.call(de,message)?de[message]:message;
  return pattern.replace(/\{(\d+)\}/g,(_,i)=>local(args[Number(i)],lang));
 };
 return {en:format('en'),de:format('de')};
}
export function combine(parts:Value[],separator:Text=''):Text{
 const join=(lang:Language)=>parts.map(part=>local(part,lang)).join(local(separator,lang));
 return {en:join('en'),de:join('de')};
}
export function lower(text:Text):Text{
 return {en:local(text).toLowerCase(),de:local(text,'de').toLocaleLowerCase('de')};
}
