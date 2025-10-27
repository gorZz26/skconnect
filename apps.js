/* Shared app JS for Menu / Events / Announcements pages
   - calendar generation + click-to-show events
   - modals (learn more, register, confirmation)
   - custom yellow tooltips for sidebar icons
*/

(() => {
  // ---------- Utilities ----------
  function qs(sel, root=document){return root.querySelector(sel)}
  function qsa(sel, root=document){return Array.from((root||document).querySelectorAll(sel))}

  // ------------- Sidebar tooltip setup (all pages) -------------
  document.querySelectorAll('.nav-item').forEach(el=>{
    // remove native title to prevent native white tooltip
    const t = el.getAttribute('data-tip') || el.getAttribute('title') || ''
    if(t) el.removeAttribute('title')
    // attach dynamic bubble text
    let bubble = el.querySelector('.tip')
    if(!bubble){
      bubble = document.createElement('div'); bubble.className='tip'
      bubble.textContent = t
      el.appendChild(bubble)
    }
  })

  // ------------- Simple modal helpers -------------
  window.showModal = function(id){
    const bd = qs(`#${id}`)
    if(!bd) return
    bd.style.display = 'flex'
    setTimeout(()=>bd.classList.add('open'),10)
  }
  window.hideModal = function(id){
    const bd = qs(`#${id}`)
    if(!bd) return
    bd.classList.remove('open')
    setTimeout(()=>bd.style.display='none',200)
  }

  // close backdrop on click outside modal content
  qsa('.modal-backdrop').forEach(b=>{
    b.addEventListener('click', e=>{
      if(e.target === b){
        b.style.display='none'
      }
    })
  })

  // ------------- Events page functionality -------------
  if(document.body.dataset.page === 'events'){
    const events = [
      {id:1,title:'Coastal Clean-up',date:'2025-10-03',time:'6:00 AM - 11:00 AM',place:'Dulao Shoreline',cat:'Community',desc:'A community activity that involves volunteers collecting and properly disposing of trash along shorelines.'},
      {id:2,title:'Youth Beach Soccer',date:'2025-10-15',time:'3:00 PM - 6:00 PM',place:'Dulao Field',cat:'Youth',desc:'Youth friendly beach soccer tournament.'},
      {id:3,title:'Community Concert',date:'2025-10-19',time:'6:00 PM - 9:00 PM',place:'Town Plaza',cat:'Community',desc:'Evening music concert showcasing local talent.'}
    ]

    // render events in main list
    const listRoot = qs('.events-list')
    function renderList(filtered = events){
      listRoot.innerHTML = ''
      filtered.forEach(ev=>{
        const el = document.createElement('div'); el.className='event-item'
        el.innerHTML = `<h3>${ev.title}</h3>
          <div class="event-meta">${new Date(ev.date).toLocaleDateString(undefined,{month:'short', day:'numeric', year:'numeric'})} • ${ev.time} • ${ev.place}</div>
          <div class="event-desc">${ev.desc}</div>
          <div class="cat-pill">${ev.cat}</div>
          <div style="margin-top:12px">
            <button class="btn" data-ev="${ev.id}" data-action="learn">Learn more</button>
            <button class="btn outline" data-ev="${ev.id}" data-action="register">Register</button>
          </div>`
        listRoot.appendChild(el)
      })
    }
    renderList()

    // calendar generator for the month of October 2025 (example)
    function buildCalendar(year,month){
      const calRoot = qs('.calendar-grid') || qs('.calendar')
      if(!calRoot) return
      calRoot.innerHTML = ''
      const first = new Date(year,month,1)
      const last = new Date(year,month+1,0)
      const startDay = first.getDay()
      // create blanks for previous month
      for(let i=0;i<startDay;i++){
        const d = document.createElement('div'); d.className='cal-day'; d.innerHTML=''
        calRoot.appendChild(d)
      }
      for(let d=1; d<= last.getDate(); d++){
        const el = document.createElement('div'); el.className='cal-day'; el.textContent = d
        const iso = new Date(year,month,d).toISOString().slice(0,10)
        // highlight if events exist on this date
        if(events.some(e=>e.date===iso)) el.classList.add('has-event')
        el.addEventListener('click', ()=> onDateClick(iso, el))
        calRoot.appendChild(el)
      }
    }
    buildCalendar(2025,9) // month index: 9 => October

    // on date click => list events in right column
    function onDateClick(iso, el){
      // mark selected
      qsa('.cal-day').forEach(c=>c.classList.remove('active'))
      el.classList.add('active')
      const dayEvents = events.filter(e=>e.date===iso)
      const container = qs('.events-on-day')
      if(!container) return
      container.innerHTML = ''
      if(dayEvents.length===0){
        container.innerHTML = '<div class="card">No events on this date.</div>'
        return
      }
      dayEvents.forEach(ev=>{
        const c = document.createElement('div'); c.className='event-item'
        c.style.borderRadius='10px'; c.style.padding='12px'
        c.innerHTML = `<h4 style="margin:0">${ev.title} <span class="cat-pill" style="position:static;float:right">${ev.cat}</span></h4>
        <div class="event-meta">${new Date(ev.date).toLocaleDateString()} • ${ev.time} • ${ev.place}</div>
        <div class="event-desc">${ev.desc}</div>
        <div style="margin-top:10px">
          <button class="btn" data-ev="${ev.id}" data-action="learn">Learn more</button>
          <button class="btn outline" data-ev="${ev.id}" data-action="register">Register</button>
        </div>`
        container.appendChild(c)
      })
    }

    // handle Learn more / Register clicks using event delegation
    document.addEventListener('click',(e)=>{
      const btn = e.target.closest('[data-action]')
      if(!btn) return
      const id = Number(btn.dataset.ev)
      const ev = events.find(x=>x.id===id)
      if(!ev) return
      if(btn.dataset.action === 'learn'){
        // show learn modal populated
        qs('#learnModal .title').textContent = ev.title
        qs('#learnModal .content').innerHTML = `<div class="event-meta">${new Date(ev.date).toLocaleDateString()} • ${ev.time} • ${ev.place}</div>
          <div style="margin-top:10px">${ev.desc}</div>`
        showModal('learnModal')
      } else if(btn.dataset.action === 'register'){
        // show register modal with event title in header
        qs('#registerModal .title').textContent = `Join SKConnect - ${ev.title}`
        qs('#registerModal').dataset.eventId = ev.id
        showModal('registerModal')
      }
    })

    // register form submit -> confirmation modal
    qs('#registerForm')?.addEventListener('submit', (ev)=>{
      ev.preventDefault()
      const id = qs('#registerModal').dataset.eventId
      // (we could collect form fields; for now show success)
      hideModal('registerModal')
      setTimeout(()=> {
        qs('#successModal .message').textContent = 'You are now registered - Thank You!'
        showModal('successModal')
      },200)
    })

    // close handlers for modals
    qsa('[data-close]').forEach(b=>{
      b.addEventListener('click', ()=> {
        const target = b.dataset.close
        hideModal(target)
      })
    })

    // initial select if any events on first available date - mimic your design
    const firstEventDate = events[0]?.date
    if(firstEventDate){
      const el = Array.from(document.querySelectorAll('.cal-day')).find(x=>{
        return x.textContent == new Date(firstEventDate).getDate()
      })
      if(el) setTimeout(()=>onDateClick(firstEventDate, el),300)
    }

    // Filters (Sports / Community / Youth / All) — simple client-side filter
    qsa('.filter-btn').forEach(b=>{
      b.addEventListener('click', ()=>{
        qsa('.filter-btn').forEach(x=>x.classList.remove('active'))
        b.classList.add('active')
        const cat = b.dataset.cat
        if(cat === 'All') renderList(events)
        else renderList(events.filter(e=>e.cat.toLowerCase() === cat.toLowerCase()))
      })
    })
  } // end events page

  // ------------- Announcements page functionality -------------
  if(document.body.dataset.page === 'announcements'){
    const postsRoot = qs('#postsRoot')
    // sample initial posts
    const posts = [
      {id:1, text:'Great event today — felt very meaningful!', likes:45},
      {id:2, text:'Thanks SKConnect for organizing the cleanup!', likes:28}
    ]
    function renderPosts(){
      postsRoot.innerHTML = ''
      posts.slice().reverse().forEach(p=>{
        const el = document.createElement('div'); el.className='post-card'
        el.innerHTML = `<div>${p.text}</div>
          <div class="post-actions">
            <div class="like-btn" data-id="${p.id}" style="cursor:pointer;padding:8px;background:transparent;border-radius:8px">
              <img src="icons/like.svg" alt="like" style="width:28px;height:28px;opacity:.9">
              <div class="like-bubble">Like</div>
            </div>
          </div>`
        // hover bubble: show only yellow bubble
        el.querySelector('.like-btn').addEventListener('mouseenter', (ev)=>{
          const b = ev.currentTarget.querySelector('.like-bubble'); b.style.display='block'
        })
        el.querySelector('.like-btn').addEventListener('mouseleave', (ev)=>{
          const b = ev.currentTarget.querySelector('.like-bubble'); b.style.display='none'
        })
        postsRoot.appendChild(el)
      })
    }
    renderPosts()
    // post new
    qs('#postForm')?.addEventListener('submit', (e)=>{
      e.preventDefault()
      const txt = qs('#postText').value.trim()
      if(!txt) return
      posts.push({id:Date.now(), text:txt, likes:0})
      qs('#postText').value = ''
      renderPosts()
    })
  }

})(); // EOF IIFE
