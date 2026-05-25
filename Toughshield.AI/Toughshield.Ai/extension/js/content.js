function toughshieldScan(){

let url=window.location.href.toLowerCase();

let risk=0;
let reasons=[];


// ----------------------
// Domain Threat Checks
// ----------------------

let fakeDomains=[
"g00gle",
"amaz0n",
"paytm-secure",
"secure-login"
];

fakeDomains.forEach(domain=>{
if(url.includes(domain)){
risk+=50;
reasons.push("Fake domain detected");
}
});


// HTTPS check
if(!url.startsWith("https")){
risk+=20;
reasons.push("Unsecured connection");
}



// ----------------------
// Page Content Scan
// ----------------------

let text=
document.body.innerText.toLowerCase();

let suspiciousWords=[
"verify urgently",
"send otp",
"wallet recovery",
"login immediately",
"account blocked",
"click here now"
];

suspiciousWords.forEach(word=>{
if(text.includes(word)){
risk+=15;
reasons.push(word);
}
});



// ----------------------
// Fake Login Form Check
// ----------------------

let passwordFields=
document.querySelectorAll(
'input[type="password"]'
);

if(
passwordFields.length>0 &&
(
url.includes("verify") ||
url.includes("secure") ||
url.includes("login")
)
){
risk+=30;
reasons.push(
"Suspicious login form"
);
}



// ----------------------
// Decision Engine
// ----------------------

if(risk>=50){
showWarning(risk,reasons);
}

}




function showWarning(score,reasons){

if(
document.getElementById(
"toughshield-warning"
)
){
return;
}

let banner=document.createElement("div");

banner.id="toughshield-warning";

banner.innerHTML=`
<div style="
position:fixed;
top:0;
left:0;
width:100%;
background:#ffdddd;
color:#900;
padding:20px;
font-size:20px;
font-weight:bold;
z-index:999999;
border-bottom:4px solid red;
text-align:center;
">

🚨 TOUGHSHIELD WARNING:
Potential Phishing Threat

<br>
Risk Score: ${score}

<br>
Reasons:
${reasons.join(", ")}

<br><br>

<button id="leavePage"
style="
padding:10px 20px;
margin-right:10px;
">
Leave Site
</button>

<button id="ignoreWarn"
style="
padding:10px 20px;
">
Ignore Warning
</button>

</div>
`;

document.body.prepend(
banner
);


document.getElementById(
"leavePage"
).onclick=function(){

window.location.href=
"https://google.com";

};

document.getElementById(
"ignoreWarn"
).onclick=function(){

banner.remove();

};

}



// Run automatically
window.addEventListener(
"load",
function(){

setTimeout(
toughshieldScan,
1500
);

});