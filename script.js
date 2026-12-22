(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const client = () => window.supabaseClient || null;
  let currentUser = null, isAdmin = false, authMode = "signup", approvedGames = [];
  const toast = (message, error=false) => {
    const el=$("#toast"); el.textContent=message; el.classList.toggle("error",error);
    el.classList.add("show"); clearTimeout(window.__mgToast); window.__mgToast=setTimeout(()=>el.classList.remove("show"),4200);
  };
  const esc = (v="") => String(v).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeUrl = (v) => { try { const u=new URL(v); return ["https:","http:"].includes(u.protocol)?u.href:""; } catch { return ""; } };
  const setNote=(selector,msg,error=false)=>{const el=$(selector);if(el){el.textContent=msg;el.classList.toggle("error-text",error);}};
  const showAuth=(mode="login")=>{authMode=mode;$("#auth-title").textContent=mode==="signup"?"Join the universe":"Welcome back";$("#auth-submit").textContent=mode==="signup"?"Create account":"Login";$("#auth-name-wrap").hidden=mode!=="signup";$("#auth-switch").textContent=mode==="signup"?"Already have an account? Login":"New player? Create an account";setNote("#auth-note","");$("#auth-dialog").showModal();};
  const requireClient=()=>{if(!client())throw new Error("Supabase is not configured. Add your Publishable key in supabase-config.js.");return client();};
  async function refreshSession(){
    if(!client()){ $("#auth-state").textContent="BACKEND NOT CONFIGURED"; return; }
    const {data,error}=await client().auth.getSession(); if(error) console.error(error);
    currentUser=data?.session?.user||null;
    $("#auth-state").textContent=currentUser?`SIGNED IN · ${currentUser.email}`:"GUEST MODE";
    $("#nav-account").textContent=currentUser?"My account":"Account / Login";
    if(currentUser){await checkAdmin();await loadProfile();await loadMyVideos();}
    else {isAdmin=false;$("#admin").classList.remove("admin-visible");$("#admin-list").innerHTML="";$("#my-videos").innerHTML="";$("#profile-form").reset();}
    $("#logout").hidden=!currentUser;
  }
  async function checkAdmin(){
    isAdmin=false;
    try { const {data,error}=await client().from("game_admins").select("user_id").eq("user_id",currentUser.id).maybeSingle(); if(error) throw error; isAdmin=!!data; }
    catch(e){console.warn("Admin lookup:",e.message);}
    if(isAdmin){$("#admin").classList.add("admin-visible");await loadAdmin();}
  }
  function renderGames(){
    const filter=$(".filter.active")?.dataset.filter||"All", query=($("#game-search").value||"").trim().toLowerCase();
    const local=(window.GAMES||[]).map(g=>({...g,source:"local"}));
    const remote=approvedGames.map(g=>({...g,source:"community",icon:"🎮",url:g.game_type==="url"?g.game_file_url:"",status:g.game_type==="url"?"PLAY NOW":"COMING SOON"}));
    const all=[...local,...remote];
    const visible=all.filter(g=>(filter==="All"||g.category===filter)&&(`${g.title} ${g.description} ${g.category}`).toLowerCase().includes(query));
    $("#game-count").textContent=`${String(visible.length).padStart(2,"0")} GAMES`;
    $("#game-grid").innerHTML=visible.length?visible.map(g=>{
      const cover=safeUrl(g.thumbnail_url||"");
      const playable=g.source==="local"?g.url:safeUrl(g.url);
      const href=playable?`href="${esc(playable)}" target="_blank" rel="noopener noreferrer"`:"";
      return `<article class="game-card"><div class="game-cover" ${cover?`style="background-image:linear-gradient(#07101b55,#07101bcc),url('${esc(cover)}')"`:""}><span>${esc(g.icon||"🎮")}</span><small>${g.source==="community"?"COMMUNITY GAME":"MUSHAID ORIGINAL"}</small></div><div class="game-info"><span class="game-category">${esc(g.category||"OTHER").toUpperCase()}</span><h3>${esc(g.title)}</h3><p>${esc(g.description||"Community game submission.")}</p>${g.video_url?`<a class="trailer-link" href="${esc(safeUrl(g.video_url))}" target="_blank" rel="noopener">Watch trailer ▶</a>`:""}<a class="play-link" ${href}><span>${playable? "PLAY NOW":esc(g.status||"DETAILS")}</span><span>↗</span></a></div></article>`;
    }).join(""):'<div class="empty-state">No games found. Try another category or search.</div>';
  }
  async function loadApproved(){
    if(!client()){renderGames();return;}
    try{const {data,error}=await client().from("game_submissions").select("*").eq("status","approved").order("created_at",{ascending:false}).limit(100);if(error)throw error;approvedGames=data||[];}
    catch(e){console.warn("Approved games:",e.message);approvedGames=[];}
    renderGames();
  }
  async function authSubmit(e){
    e.preventDefault();const f=new FormData(e.currentTarget),email=String(f.get("email")||"").trim(),password=String(f.get("password")||""),username=String(f.get("username")||"").trim();
    try{const sb=requireClient();$("#auth-submit").disabled=true;setNote("#auth-note","Connecting securely...");
      if(authMode==="signup"){
        const {data,error}=await sb.auth.signUp({email,password,options:{data:{username}}});if(error)throw error;
        if(data.session){toast("Account created. You are signed in.");$("#auth-dialog").close();await refreshSession();}
        else setNote("#auth-note","Sign-up request sent. Check your email to confirm, then log in.");
      }else{const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;$("#auth-dialog").close();toast("Login successful.");await refreshSession();}
    }catch(err){setNote("#auth-note",err.message,true);}finally{$("#auth-submit").disabled=false;}
  }
  async function submitGame(e){
    e.preventDefault();const form=e.currentTarget;try{
      if(!currentUser)throw new Error("Please login before submitting a game.");
      const f=new FormData(e.currentTarget),title=String(f.get("title")||"").trim(),category=String(f.get("category")||"Other"),description=String(f.get("description")||"").trim();
      let gameUrl=safeUrl(String(f.get("game_url")||"")),gameType=gameUrl?"url":"zip",file=f.get("game_file");
      if(file&&file.size>0){
        if(!file.name.toLowerCase().endsWith(".zip"))throw new Error("Please choose a ZIP file.");
        if(file.size>50*1024*1024)throw new Error("ZIP must be 50 MB or smaller.");
        const path=`${currentUser.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
        const {error:upErr}=await client().storage.from("game-uploads").upload(path,file,{contentType:"application/zip",upsert:false});if(upErr)throw upErr;
        gameUrl=path;gameType="zip";
      }
      if(!gameUrl)throw new Error("Add a playable game URL or select a ZIP file.");
      const payload={title,category,description,thumbnail_url:safeUrl(String(f.get("thumbnail_url")||""))||null,game_file_url:gameUrl,game_type:gameType,status:"pending",submitted_by:currentUser.id};
      const trailer=safeUrl(String(f.get("video_url")||""));
      let {error}=await client().from("game_submissions").insert(trailer?{...payload,video_url:trailer}:payload);
      if(error&&/video_url/.test(error.message))({error}=await client().from("game_submissions").insert(payload));
      if(error)throw error;
      if(trailer){const {error:ve}=await client().from("creator_videos").insert({user_id:currentUser.id,title:`${title} — trailer`,video_url:trailer});if(ve)console.warn("Trailer link could not be saved:",ve.message);}
      form.reset();setNote("#submit-note","Submission received! It will appear publicly after admin approval.");toast("Game submitted for review.");
    }catch(err){setNote("#submit-note",err.message,true);toast(err.message,true);}
  }
  async function loadProfile(){
    if(!currentUser)return;
    try{const {data,error}=await client().from("creator_profiles").select("*").eq("user_id",currentUser.id).maybeSingle();if(error)throw error;
      if(!data){const username=currentUser.user_metadata?.username;if(username){$("#profile-form").elements.username.value=username;const {error:pe}=await client().from("creator_profiles").upsert({user_id:currentUser.id,username},{onConflict:"user_id",ignoreDuplicates:true});if(pe)console.warn("Profile create:",pe.message);}return;}
      const form=$("#profile-form");["username","avatar_url","bio","youtube_url","instagram_url","facebook_url","other_url"].forEach(k=>{if(form.elements[k])form.elements[k].value=data[k]||"";});
    }catch(e){console.warn("Profile load:",e.message);}
  }
  async function saveProfile(e){
    e.preventDefault();try{if(!currentUser)throw new Error("Login required.");const f=new FormData(e.currentTarget),row={user_id:currentUser.id,username:String(f.get("username")||"").trim(),avatar_url:safeUrl(String(f.get("avatar_url")||""))||null,bio:String(f.get("bio")||"").trim(),youtube_url:safeUrl(String(f.get("youtube_url")||""))||null,instagram_url:safeUrl(String(f.get("instagram_url")||""))||null,facebook_url:safeUrl(String(f.get("facebook_url")||""))||null,other_url:safeUrl(String(f.get("other_url")||""))||null,updated_at:new Date().toISOString()};
      const {error}=await client().from("creator_profiles").upsert(row,{onConflict:"user_id"});if(error)throw error;toast("Profile saved.");
    }catch(err){toast(err.message,true);}
  }
  async function uploadVideo(e){
    e.preventDefault();const form=e.currentTarget;try{if(!currentUser)throw new Error("Login required.");const f=new FormData(form),title=String(f.get("title")||"").trim(),file=f.get("video_file");let videoUrl=safeUrl(String(f.get("video_url")||""));
      if(file&&file.size>0){if(!["video/mp4","video/webm"].includes(file.type))throw new Error("Only MP4 or WebM videos are supported.");if(file.size>50*1024*1024)throw new Error("Video must be 50 MB or smaller.");const path=`${currentUser.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;const {error}=await client().storage.from("creator-media").upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;const {data}=client().storage.from("creator-media").getPublicUrl(path);videoUrl=data.publicUrl;}
      if(!videoUrl)throw new Error("Add a video link or select an MP4/WebM file.");
      const {error}=await client().from("creator_videos").insert({user_id:currentUser.id,title,video_url:videoUrl});if(error)throw error;form.reset();toast("Video published.");await loadMyVideos();
    }catch(err){toast(err.message,true);}
  }
  async function loadMyVideos(){
    if(!currentUser)return;try{const {data,error}=await client().from("creator_videos").select("id,title,video_url,created_at").eq("user_id",currentUser.id).order("created_at",{ascending:false}).limit(20);if(error)throw error;
      $("#my-videos").innerHTML=(data||[]).map(v=>`<div class="video-row"><span>▶</span><div><b>${esc(v.title)}</b><a href="${esc(safeUrl(v.video_url))}" target="_blank" rel="noopener">Open video ↗</a></div></div>`).join("")||'<p class="form-note">No videos shared yet.</p>';
    }catch(e){console.warn("Video list:",e.message);}
  }
  async function loadAdmin(){
    if(!isAdmin||!currentUser)return;const box=$("#admin-list");box.innerHTML='<p class="form-note">Loading submissions...</p>';
    try{const {data,error}=await client().from("game_submissions").select("*").order("created_at",{ascending:false}).limit(100);if(error)throw error;
      box.innerHTML=(data||[]).map(g=>`<article class="admin-row"><div><b>${esc(g.title||"Untitled")}</b><small>${esc(g.category||"Other")} · ${esc(g.status||"pending")} · ${esc(g.game_type||"unknown")}</small><p>${esc(g.description||"")}</p></div><div class="admin-actions"><button data-review="${g.id}" data-status="approved">Approve</button><button data-review="${g.id}" data-status="rejected" class="reject">Reject</button>${g.game_type==="zip"?`<button data-download="${g.id}" data-path="${esc(g.game_file_url||"")}">Review ZIP</button>`:""}</div></article>`).join("")||'<p class="form-note">No submissions yet.</p>';
    }catch(e){box.innerHTML=`<p class="error-text">${esc(e.message)}</p>`;}
  }
  async function reviewSubmission(id,status){
    try{const {data,error}=await client().from("game_submissions").update({status}).eq("id",id).select("id");if(error)throw error;if(!data?.length)throw new Error("Update blocked: check Supabase admin policy.");toast(`Submission ${status}.`);await loadAdmin();await loadApproved();}
    catch(e){toast(e.message,true);}
  }
  async function downloadReview(path){
    try{if(!isAdmin)throw new Error("Admin access required.");const {data,error}=await client().storage.from("game-uploads").createSignedUrl(path,120);if(error)throw error;window.open(data.signedUrl,"_blank","noopener");}
    catch(e){toast("Could not open ZIP: "+e.message,true);}
  }
  function init(){
    $("#mobile-menu").addEventListener("click",()=>$("#main-nav").classList.toggle("nav-open"));
    $("#nav-account").addEventListener("click",()=>currentUser?document.querySelector("#profile").scrollIntoView({behavior:"smooth"}):showAuth("login"));
    $$("[data-open-auth]").forEach(b=>b.addEventListener("click",()=>showAuth(b.dataset.openAuth)));
    $("#auth-switch").addEventListener("click",()=>showAuth(authMode==="signup"?"login":"signup"));
    $$("#main-nav a, #nav-account").forEach(a=>a.addEventListener("click",()=>$("#main-nav").classList.remove("nav-open")));
    $("#logout").addEventListener("click",async()=>{const {error}=await client().auth.signOut();if(error)toast(error.message,true);else{toast("Logged out.");await refreshSession();}});
    $("#auth-form").addEventListener("submit",authSubmit);
    $("#submit-form").addEventListener("submit",submitGame);
    $("#profile-form").addEventListener("submit",saveProfile);
    $("#video-form").addEventListener("submit",uploadVideo);
    $("#game-search").addEventListener("input",renderGames);
    $$("#game-filters .filter").forEach(b=>b.addEventListener("click",()=>{$$("#game-filters .filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderGames();}));
    $("#open-admin").addEventListener("click",()=>{if(!currentUser)showAuth("login");else if(!isAdmin)toast("This area is restricted to authorized admins.",true);else $("#admin").scrollIntoView({behavior:"smooth"});});
    $("#refresh-admin").addEventListener("click",loadAdmin);
    $("#admin-list").addEventListener("click",e=>{const r=e.target.closest("[data-review]"),d=e.target.closest("[data-download]");if(r)reviewSubmission(r.dataset.review,r.dataset.status);if(d)downloadReview(d.dataset.path);});
    $("#year")?.textContent && ($("#year").textContent=new Date().getFullYear());
    if(client()){client().auth.onAuthStateChange(()=>setTimeout(refreshSession,0));renderGames();loadApproved();refreshSession().catch(e=>console.error(e));}
    else {renderGames();toast("Add your Supabase Publishable key to activate accounts and uploads.",true);}
  }
  document.addEventListener("DOMContentLoaded",init);
})();