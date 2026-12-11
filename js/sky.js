function dhakaNow(){var d=new Date();try{var f=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(d),g=function(t){return +f.find(function(x){return x.type===t}).value};return {h:g('hour')+g('minute')/60,doy:Math.round((Date.UTC(g('year'),g('month')-1,g('day'))-Date.UTC(g('year'),0,0))/864e5)}}catch(e){var u=new Date(d.getTime()+216e5);return {h:u.getUTCHours()+u.getUTCMinutes()/60,doy:Math.round((u-Date.UTC(u.getUTCFullYear(),0,0))/864e5)}}}
/* rough Dhaka sunrise and sunset, within about ten minutes all year */
function sunTimes(doy){var a=2*Math.PI/365;return [5.95+.73*Math.cos(a*(doy-10)),18-.8*Math.cos(a*(doy-335))]}
function phaseOf(h,doy){var s=sunTimes(doy);return h<s[0]||h>=s[1]?3:h<s[0]+1.5?0:h>=s[1]-1.5?2:1}
function realPhase(){var n=dhakaNow();return phaseOf(n.h,n.doy)}
var skyQ;try{skyQ={dawn:0,day:1,dusk:2,night:3}[new URLSearchParams(location.search).get('sky')]}catch(e){}
var themePref='auto';try{themePref=JSON.parse(localStorage.getItem('brta2-theme'))||'auto'}catch(e){}
document.documentElement.classList.toggle('dark',themePref==='dark'||(themePref==='auto'&&(skyQ===undefined?realPhase():skyQ)===3));
