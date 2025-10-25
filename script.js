const qrText = document.getElementById('qrText');
const qrSize = document.getElementById('qrSize');
const fgColor = document.getElementById('fgColor');
const bgColor = document.getElementById('bgColor');
const logoInput = document.getElementById('logoInput');
const dropZone = document.getElementById('dropZone');
const logoSizeRange = document.getElementById('logoSizeRange');
const logoSizeVal = document.getElementById('logoSizeVal');
const generateBtn = document.getElementById('generateBtn');
const downloadPngBtn = document.getElementById('downloadPngBtn');
const downloadJpgBtn = document.getElementById('downloadJpgBtn');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');
const canvas = document.getElementById('qrCanvas');
const ctx = canvas.getContext('2d');

let lastDataUrl = null;
let logoImage = null;
let logoSizePercent = 20;

logoSizeRange.addEventListener('input', ()=>{
  logoSizePercent = parseInt(logoSizeRange.value);
  logoSizeVal.textContent = logoSizePercent + "%";
});

function handleLogoFile(file){
  if(file){
    const reader = new FileReader();
    reader.onload = ()=>{
      logoImage = new Image();
      logoImage.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
}
logoInput.addEventListener('change', e => handleLogoFile(e.target.files[0]));

dropZone.addEventListener('dragover', e=>{
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', ()=> dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', e=>{
  e.preventDefault();
  dropZone.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  handleLogoFile(file);
});

function generateQR(){
  const text = qrText.value.trim();
  if(!text) return alert("Enter text or URL first!");
  const size = parseInt(qrSize.value);
  const qr = qrcode(0,'L');
  qr.addData(text);
  qr.make();
  const tileW = size / qr.getModuleCount();
  const tileH = size / qr.getModuleCount();
  canvas.width = canvas.height = size;
  ctx.fillStyle = bgColor.value;
  ctx.fillRect(0,0,size,size);
  for(let row=0; row<qr.getModuleCount(); row++){
    for(let col=0; col<qr.getModuleCount(); col++){
      ctx.fillStyle = qr.isDark(row,col) ? fgColor.value : bgColor.value;
      ctx.fillRect(Math.round(col*tileW), Math.round(row*tileH), Math.ceil(tileW), Math.ceil(tileH));
    }
  }
  if(logoImage){
    logoImage.onload = ()=>{
      const logoSize = size * (logoSizePercent/100);
      const x = (size - logoSize)/2;
      const y = (size - logoSize)/2;
      ctx.drawImage(logoImage, x, y, logoSize, logoSize);
      lastDataUrl = canvas.toDataURL("image/png");
    };
    if(logoImage.complete) logoImage.onload();
  } else {
    lastDataUrl = canvas.toDataURL("image/png");
  }
}

function download(type){
  if(!lastDataUrl) return alert("Generate QR first!");
  const link = document.createElement('a');
  if(type==="png"){
    link.href = lastDataUrl;
    link.download = "qrcode.png";
  } else {
    const jpgData = canvas.toDataURL("image/jpeg",0.92);
    link.href = jpgData;
    link.download = "qrcode.jpg";
  }
  link.click();
}

generateBtn.addEventListener('click', generateQR);
downloadPngBtn.addEventListener('click', ()=>download("png"));
downloadJpgBtn.addEventListener('click', ()=>download("jpg"));
copyBtn.addEventListener('click', async()=>{
  if(!lastDataUrl) return alert("Generate QR first!");
  try{
    await navigator.clipboard.writeText(lastDataUrl);
    alert("QR Code (base64) copied to clipboard!");
  }catch(err){ alert("Copy failed."); }
});
clearBtn.addEventListener('click', ()=>{
  ctx.clearRect(0,0,canvas.width,canvas.height);
  qrText.value="";
  logoInput.value="";
  logoImage=null;
  lastDataUrl=null;
  logoSizeRange.value=20;
  logoSizeVal.textContent="20%";
});
