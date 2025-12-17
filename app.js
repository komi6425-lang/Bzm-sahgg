const firebaseConfig = {
  apiKey: "PUT_YOUR_KEY",
  databaseURL: "PUT_YOUR_DB_URL"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

const ADMIN_PASSWORD = "admin123";

function sanitizeEmail(e){return e.toLowerCase().replace(/\./g,'_');}

async function hashPassword(p){
  const d = new TextEncoder().encode(p);
  const b = await crypto.subtle.digest('SHA-256', d);
  return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
}

async function getUser(email){
  const s = await db.ref('users/'+sanitizeEmail(email)).once('value');
  return s.exists()?s.val():null;
}
async function saveUser(u){
  await db.ref('users/'+sanitizeEmail(u.email)).set(u);
}

// LOGIN
document.getElementById('login-btn').onclick = async ()=>{
  const email = login-email.value.trim();
  const pass = login-pass.value;
  if(email==="admin@bzm.com" && pass===ADMIN_PASSWORD){
    auth-screen.classList.add('hidden');
    admin-screen.classList.remove('hidden');
    return;
  }
  const u = await getUser(email);
  if(!u) return alert("Login failed");
  if(await hashPassword(pass) !== u.pass) return alert("Login failed");
  alert("User logged in");
};

// ADMIN SEARCH
document.getElementById('admin-search-btn').onclick = async ()=>{
  const email = admin-search-email.value.trim();
  const box = admin-search-result;
  box.innerHTML="";
  const u = await getUser(email);
  if(!u){ box.innerText="User not found"; return; }
  box.innerHTML = `<b>${u.email}</b><br><button id="reset">Reset Password</button>`;
  document.getElementById('reset').onclick = async ()=>{
    const newPass = Math.random().toString(36).slice(2,10);
    u.pass = await hashPassword(newPass);
    await saveUser(u);
    alert("New password: "+newPass);
  };
};

document.getElementById('admin-logout').onclick=()=>{
  admin-screen.classList.add('hidden');
  auth-screen.classList.remove('hidden');
};
