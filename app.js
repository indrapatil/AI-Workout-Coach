/**
 * Personalized Workout Assistant - Indrajit's Custom Build
 * Version 4.0 - Dynamic Biometric Scaling
 */

// -----------------------------------------
// AI Progression Engine (Phase 1)
// -----------------------------------------
function buildPhase1Plan(bw) {
    // Math scaling for loads (built for 34M Beginner -> CNS adaptation)
    const squatW = Math.max(5, Math.round((bw * 0.13)/2.5)*2.5); // ~10kg for 77kg
    const pressW = Math.max(5, Math.round((bw * 0.20)/2.5)*2.5); // ~15kg for 77kg
    const rowW   = Math.max(5, Math.round((bw * 0.10)/2.5)*2.5); // ~7.5kg for 77kg
    const rdlW   = Math.max(5, Math.round((bw * 0.15)/2.5)*2.5); // ~12.5kg for 77kg
    const ohpW   = Math.max(5, Math.round((bw * 0.07)/2.5)*2.5); // ~5kg for 77kg
    const legExt = Math.max(10, Math.round((bw * 0.25)/2.5)*2.5); // ~20kg for 77kg

    return [
        {
            id: "d1", name: "Full Body Foundation A", category: "Strength & Control", duration: "40 min",
            exercises: [
                { name: "Brisk Walk Warmup", sets: 1, reps: "5 mins", weightUnit: "time", suggestedWeight: "BW" },
                { name: "Dumbbell Goblet Squats", sets: 3, reps: "10-12", weightUnit: "kg", suggestedWeight: squatW },
                { name: "Machine Chest Press", sets: 3, reps: "10-12", weightUnit: "kg", suggestedWeight: pressW },
                { name: "Dumbbell Rows", sets: 3, reps: "10-12", weightUnit: "kg", suggestedWeight: rowW },
                { name: "Plank (Core Stability)", sets: 3, reps: "30s", weightUnit: "time", suggestedWeight: "BW" }
            ]
        },
        {
            id: "d2", name: "Cardio & Cholesterol Mgmt", category: "Endurance", duration: "35 min",
            exercises: [
                { name: "Brisk Treadmill Walk (3% Inc)", sets: 1, reps: "25 mins", weightUnit: "time", suggestedWeight: "Spd 4.5" },
                { name: "Glute Bridges (Posture Fix)", sets: 3, reps: "15", weightUnit: "bodyweight", suggestedWeight: "BW" },
                { name: "Bird-Dog (Rotational Core)", sets: 3, reps: "10 /side", weightUnit: "bodyweight", suggestedWeight: "BW" }
            ]
        },
        {
            id: "d3", name: "Full Body Foundation B", category: "Strength & Control", duration: "40 min",
            exercises: [
                { name: "Brisk Walk Warmup", sets: 1, reps: "5 mins", weightUnit: "time", suggestedWeight: "BW" },
                { name: "Dumbbell RDLs (Glutes)", sets: 3, reps: "10-12", weightUnit: "kg", suggestedWeight: rdlW },
                { name: "Seated DB Overhead Press", sets: 3, reps: "10-12", weightUnit: "kg", suggestedWeight: ohpW },
                { name: "Machine Leg Extensions", sets: 3, reps: "15", weightUnit: "kg", suggestedWeight: legExt },
                { name: "Dead Bug (Core Fix)", sets: 3, reps: "10 /side", weightUnit: "time", suggestedWeight: "BW" }
            ]
        },
        {
            id: "d4", name: "Active Recovery & Mobility", category: "Recovery", duration: "30 min",
            exercises: [
                { name: "Stationary Bike (Light)", sets: 1, reps: "20 mins", weightUnit: "time", suggestedWeight: "Level 2" },
                { name: "Cat-Cow Stretch", sets: 2, reps: "12", weightUnit: "bodyweight", suggestedWeight: "BW" },
                { name: "Hip Flexor Stretch", sets: 2, reps: "30s /side", weightUnit: "time", suggestedWeight: "BW" }
            ]
        }
    ];
}

// -----------------------------------------
// State Management
// -----------------------------------------
const state = {
    user: { 
        name: 'Indrajit', 
        plan: [], 
        history: [],
        bodyweightHistory: [{ date: new Date().toLocaleDateString(), weight: 77 }] 
    },
    currentRoute: 'onboarding',
    todaysWorkout: null,
    activeWorkout: null,
    timer: { interval: null, timeLeft: 0 }
};

// -----------------------------------------
// Core Router
// -----------------------------------------
function init() {
    const savedUser = localStorage.getItem('workout_user');
    if (savedUser) {
        try {
            const parsed = JSON.parse(savedUser);
            if (parsed) state.user = parsed;
            if (!state.user.history) state.user.history = [];
            if (!state.user.bodyweightHistory) {
                state.user.bodyweightHistory = [{ date: new Date().toLocaleDateString(), weight: 77 }];
            }
        } catch(e) {}
    }
    
    // Dynamically build plan based on bodyweight
    const currentBW = state.user.bodyweightHistory[0].weight;
    state.user.plan = buildPhase1Plan(currentBW);
    
    // Assign correct daily workout
    const historyCount = state.user.history ? state.user.history.length : 0;
    state.todaysWorkout = state.user.plan[historyCount % state.user.plan.length];
    
    const seenWelcome = localStorage.getItem('indrajit_welcome_seen');
    setTimeout(() => {
        if (seenWelcome) navigate('dashboard');
        else navigate('onboarding');
    }, 300);
}

function navigate(route) {
    state.currentRoute = route;
    const appContainer = document.getElementById('app');
    
    if(state.timer.interval) clearInterval(state.timer.interval);
    
    appContainer.innerHTML = '';
    appContainer.classList.add('fade-in');
    setTimeout(() => appContainer.classList.remove('fade-in'), 300);
    window.scrollTo(0, 0); 
    
    switch (route) {
        case 'onboarding': renderOnboarding(appContainer); break;
        case 'dashboard': renderDashboard(appContainer); break;
        case 'workout_active': renderActiveWorkout(appContainer); break;
        case 'plan': renderPlanView(appContainer); break;
        case 'profile': renderProfile(appContainer); break;
        case 'history': renderHistory(appContainer); break;
        default: renderDashboard(appContainer);
    }
}

// -----------------------------------------
// Views
// -----------------------------------------
function renderOnboarding(container) {
    container.innerHTML = `
        <div class="onboarding-view" style="padding: 24px; padding-top: 60px; padding-bottom: 80px;">
            <h1 style="font-size: 2.2rem; margin-bottom: 8px;">Welcome,<br><span style="color: var(--accent-primary)">Indrajit</span></h1>
            <p style="color: var(--text-secondary); margin-bottom: 32px; line-height: 1.5;">Your custom 3-month adaptation protocol is completely ready.</p>
            <button onclick="startApp()" style="background: var(--accent-primary); color: white; width: 100%; padding: 18px; border: none; border-radius: var(--radius-md); font-weight: 700; font-size: 1.1rem; cursor: pointer;">
                Enter My Dashboard <i class="las la-arrow-right"></i>
            </button>
        </div>
    `;
}

window.startApp = function() {
    localStorage.setItem('indrajit_welcome_seen', 'true');
    navigate('dashboard');
}

function renderDashboard(container) {
    const workout = state.todaysWorkout;
    const historyCount = state.user.history ? state.user.history.length : 0;
    const lifetimeDay = historyCount + 1;
    
    const workoutsInCurrentBlock = historyCount % 4;
    const progressBlockWidth = (workoutsInCurrentBlock / 4) * 100;

    container.innerHTML = `
        <div class="dashboard-view" style="padding: 24px; padding-bottom: 80px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding-top: 20px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <div style="background: linear-gradient(135deg, var(--accent-primary), #8B5CF6); width: 36px; height: 36px; border-radius: 8px; display: flex; justify-content: center; align-items: center; box-shadow: 0 4px 10px rgba(59, 130, 246, 0.4);">
                        <i class="las la-bolt" style="color: white; font-size: 1.4rem;"></i>
                    </div>
                    <span style="font-weight: 800; font-size: 1.2rem; letter-spacing: -0.5px;">Nexus<span style="color: var(--accent-primary);">Fit</span></span>
                </div>
                <div onclick="navigate('profile')" style="width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, var(--bg-card), var(--bg-card-hover)); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; border: 1px solid rgba(255,255,255,0.1); cursor: pointer; transition: transform 0.2s;" onmousedown="this.style.transform='scale(0.95)'" onmouseup="this.style.transform='scale(1)'">
                    <span style="font-weight: 700; color: white;">IP</span>
                </div>
            </div>
            
            <div style="margin-bottom: 32px;">
                <span style="font-size: 0.7rem; color: var(--accent-secondary); font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">MONTH 1-3 : ADAPTATION</span>
                <h2 style="font-size: 1.8rem; letter-spacing: -0.5px;">Lifetime Day ${lifetimeDay}</h2>
            </div>
            
            <h3 style="margin-bottom: 16px; font-size: 1.2rem;">Today's Objective</h3>
            
            <div class="today-plan" style="background: linear-gradient(135deg, var(--accent-primary), #2563EB); padding: 24px; border-radius: var(--radius-lg); margin-bottom: 32px; box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3); position: relative; overflow: hidden;">
                <i class="las la-dumbbell" style="position: absolute; right: -20px; top: -10px; font-size: 15rem; opacity: 0.1; color: white;"></i>
                <div style="position: relative; z-index: 2;">
                    <span style="background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: var(--radius-pill); font-size: 0.8rem; font-weight: 600; display: inline-block; margin-bottom: 12px;">${workout.category.toUpperCase()}</span>
                    <h3 style="font-size: 1.6rem; margin-bottom: 4px;">${workout.name}</h3>
                    <p style="opacity: 0.9; margin-bottom: 24px; font-size: 0.9rem;">
                        <i class="las la-clock"></i> ${workout.duration} &nbsp; <i class="las la-dumbbell"></i> ${workout.exercises.length} Ex
                    </p>
                    <button onclick="startWorkout()" style="background: white; color: var(--bg-main); width: 100%; border: none; padding: 16px; border-radius: var(--radius-md); font-weight: 700; font-size: 1.05rem; cursor: pointer;">
                        <i class="las la-play" style="font-size: 1.5rem;"></i> Start Workout
                    </button>
                    <!-- Note: Removed the "View Day X" preview buttons as requested to avoid layout confusion -->
                </div>
            </div>
            
            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 16px;">
                <h3 style="font-size: 1.2rem;">Habit Tracking</h3>
                <span style="color: var(--accent-primary); font-size: 0.85rem; font-weight: 600;">Total: ${historyCount} 🏅</span>
            </div>
            
            <div onclick="navigate('history')" style="background: var(--bg-card); cursor: pointer; border-radius: var(--radius-md); padding: 24px; display: flex; align-items: center; justify-content: space-between;">
                <div style="flex: 1;">
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 4px;">4-Day Cycle Phase</p>
                    <h2 style="font-size: 1.8rem;">${workoutsInCurrentBlock}/4 <span style="font-size: 0.9rem; color: var(--text-secondary); font-weight: normal;">Done (Tap Calendar)</span></h2>
                    <div style="height: 6px; background: var(--bg-main); width: 100%; border-radius: 3px; margin-top: 12px; overflow: hidden;">
                        <div style="height: 100%; width: ${progressBlockWidth}%; background: var(--success);"></div>
                    </div>
                </div>
                <i class="las la-angle-right" style="font-size: 1.5rem; color: var(--text-secondary); margin-left: 12px;"></i>
            </div>
        </div>
        ${renderBottomNav('home')}
    `;
}

function renderBottomNav(activeTab) {
    const getColor = (tab) => tab === activeTab ? 'var(--accent-primary)' : 'var(--text-secondary)';
    return `
        <div style="position: fixed; bottom: 0; width: 100%; max-width: 480px; background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(10px); border-top: 1px solid var(--bg-card); display: flex; justify-content: space-around; padding: 12px 0 20px 0; z-index: 10;">
            <div onclick="navigate('dashboard')" style="color: ${getColor('home')}; text-align: center; cursor: pointer; flex: 1;">
                <i class="las la-home" style="font-size: 1.6rem; display: block; margin-bottom: 2px;"></i><span style="font-size: 0.7rem; font-weight: 600;">Home</span>
            </div>
            <div onclick="navigate('plan')" style="color: ${getColor('plan')}; text-align: center; cursor: pointer; flex: 1;">
                <i class="las la-clipboard-list" style="font-size: 1.6rem; display: block; margin-bottom: 2px;"></i><span style="font-size: 0.7rem; font-weight: 600;">Plan</span>
            </div>
            <div onclick="navigate('history')" style="color: ${getColor('history')}; text-align: center; cursor: pointer; flex: 1;">
                <i class="las la-calendar-check" style="font-size: 1.6rem; display: block; margin-bottom: 2px;"></i><span style="font-size: 0.7rem; font-weight: 600;">Calendar</span>
            </div>
        </div>
    `;
}

function renderPlanView(container) {
    const plan = state.user.plan || [];
    const historyCount = state.user.history ? state.user.history.length : 0;
    
    const blockBase = Math.floor(historyCount / plan.length) * plan.length;
    
    let planHTML = plan.map((workout, index) => {
        const actualDayNum = blockBase + index + 1;
        const isCompleted = actualDayNum <= historyCount;
        
        return `
        <div class="card" style="background: var(--bg-card); padding: 20px; border-radius: var(--radius-md); margin-bottom: 16px; border-left: 4px solid ${isCompleted ? 'var(--success)' : 'var(--accent-primary)'}; opacity: ${isCompleted ? '0.6' : '1'};">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                <div>
                    <span style="color: ${isCompleted ? 'var(--success)' : 'var(--accent-primary)'}; font-size: 0.8rem; font-weight: bold; text-transform: uppercase;">
                        Day ${actualDayNum} • ${isCompleted ? 'COMPLETED' : workout.category}
                    </span>
                    <h3 style="font-size: 1.2rem; margin-top: 4px; text-decoration: ${isCompleted ? 'line-through' : 'none'};">${workout.name}</h3>
                </div>
                <span style="background: var(--bg-main); padding: 4px 8px; border-radius: var(--radius-sm); font-size: 0.8rem; color: var(--text-secondary);"><i class="las la-clock"></i> ${workout.duration}</span>
            </div>
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 16px;">${workout.exercises.map(e => e.name).join('<br> • ')}</p>
        </div>`
    }).join('');

    container.innerHTML = `
        <div style="padding: 24px; padding-bottom: 80px;">
            <h2 style="font-size: 1.8rem; margin-bottom: 8px; padding-top: 20px;">Current Weekly Core</h2>
            <p style="color: var(--text-secondary); margin-bottom: 24px;">Your adaptive 4-day physical progression map.</p>
            ${planHTML}
        </div>
        ${renderBottomNav('plan')}
    `;
}

function renderHistory(container) {
    const history = state.user.history || [];
    
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth(); 
    
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay(); 
    
    const histMap = {};
    history.forEach(log => {
        if(log.rawDate) histMap[log.rawDate] = true;
    });

    let gridHTML = `<div style="display:grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-bottom: 8px;">
        <div style="text-align:center; font-size:0.7rem; color:var(--text-secondary);">S</div>
        <div style="text-align:center; font-size:0.7rem; color:var(--text-secondary);">M</div>
        <div style="text-align:center; font-size:0.7rem; color:var(--text-secondary);">T</div>
        <div style="text-align:center; font-size:0.7rem; color:var(--text-secondary);">W</div>
        <div style="text-align:center; font-size:0.7rem; color:var(--text-secondary);">T</div>
        <div style="text-align:center; font-size:0.7rem; color:var(--text-secondary);">F</div>
        <div style="text-align:center; font-size:0.7rem; color:var(--text-secondary);">S</div>
    </div><div style="display:grid; grid-template-columns: repeat(7, 1fr); gap: 6px;">`;

    for(let i=0; i<firstDayIndex; i++) gridHTML += `<div></div>`;

    const todayStr = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    const todayZeroed = new Date(year, month, today.getDate()).getTime();

    for(let d=1; d<=daysInMonth; d++) {
        const padM = String(month+1).padStart(2,'0');
        const padD = String(d).padStart(2,'0');
        const dateStr = `${year}-${padM}-${padD}`;
        const iterDateMillis = new Date(year, month, d).getTime();
        const dayOfWeek = new Date(year, month, d).getDay(); 
        const isRestDay = (dayOfWeek === 0 || dayOfWeek === 3 || dayOfWeek === 6);
        
        let bgColor = "var(--bg-card)";
        let border = "1px solid var(--bg-card-hover)";
        let color = "var(--text-secondary)";
        
        if (histMap[dateStr]) {
            bgColor = "var(--success)"; 
            color = "white";
            border = "none";
        } else if (iterDateMillis < todayZeroed) {
            if (isRestDay) {
                bgColor = "rgba(255,255,255,0.02)";
                border = "1px dashed rgba(255,255,255,0.1)";
                color = "rgba(255,255,255,0.2)";
            } else {
                bgColor = "rgba(248, 113, 113, 0.05)";
                border = "1px solid rgba(248, 113, 113, 0.2)";
                color = "rgba(248, 113, 113, 0.7)";
            }
        } else if (isRestDay && iterDateMillis >= todayZeroed) {
             bgColor = "rgba(255,255,255,0.02)";
             border = "1px dashed rgba(255,255,255,0.1)";
             color = "rgba(255,255,255,0.2)";
        }
        
        if (dateStr === todayStr && !histMap[dateStr]) border += "; box-shadow: inset 0 0 0 2px var(--accent-primary)";

        gridHTML += `<div style="background:${bgColor}; border:${border}; color:${color}; border-radius:4px; aspect-ratio:1; display:flex; align-items:center; justify-content:center; font-size:0.9rem; font-weight:bold;">${d}</div>`;
    }
    gridHTML += `</div>`;

    let listHTML = history.length === 0 ? 
        `<p style="color:var(--text-secondary); text-align:center; margin-top:20px;">No workouts logged yet. Your red/green map will populate here.</p>` 
        : history.map(log => `
            <div style="background: var(--bg-card); padding: 16px 20px; border-radius: var(--radius-md); margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; border-left: 3px solid var(--success);">
                <div>
                    <h4 style="font-size: 1.05rem; margin-bottom: 4px;">${log.name}</h4>
                    <p style="color: var(--text-secondary); font-size: 0.85rem;">${log.dateFormatted || log.date || "Past Log"}</p>
                </div>
                <i class="las la-check-circle" style="color: var(--success); font-size: 1.5rem;"></i>
            </div>
        `).join('');

    container.innerHTML = `
        <div style="padding: 24px; padding-bottom: 80px;">
            <h2 style="font-size: 1.8rem; margin-bottom: 24px; padding-top: 20px;">Habit Calendar</h2>
            <div style="background: var(--bg-card); padding: 20px; border-radius: var(--radius-md); margin-bottom: 32px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                <div style="display:flex; justify-content:space-between; margin-bottom: 16px;">
                    <h3 style="font-size:1.1rem;">${monthNames[month]} ${year}</h3>
                </div>
                ${gridHTML}
            </div>
            <h3 style="font-size: 1.2rem; margin-bottom: 16px;">Logs</h3>
            ${listHTML}
        </div>
        ${renderBottomNav('history')}
    `;
}

function renderProfile(container) {
    const currentWeight = state.user.bodyweightHistory[0].weight;
    
    container.innerHTML = `
        <div style="padding: 24px; padding-bottom: 80px;">
            <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 32px; padding-top: 20px;">
                <i class="las la-arrow-left" onclick="navigate('dashboard')" style="font-size: 1.5rem; cursor: pointer; background: var(--bg-card); padding: 8px; border-radius: 50%;"></i>
                <h2 style="font-size: 1.8rem; margin: 0;">AI Coach Profile</h2>
            </div>
            
            <div class="card" style="background: var(--bg-card); padding: 20px; border-radius: var(--radius-md); margin-bottom: 24px;">
                <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
                    <div style="width: 60px; height: 60px; border-radius: 50%; background: var(--accent-primary); display: flex; align-items: center; justify-content: center; font-size: 1.8rem; color: white; font-weight: 700;">IP</div>
                    <div>
                        <h3 style="font-size: 1.2rem; margin-bottom: 4px;">Indrajit Patil</h3>
                        <p style="color: var(--accent-primary); font-size: 0.9rem; font-weight: bold;">Bodyweight: ${currentWeight} kg</p>
                    </div>
                </div>
            </div>

            <button onclick="toggleDietModal()" style="background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.3); color: var(--success); width: 100%; padding: 16px; border-radius: var(--radius-md); font-weight: 700; font-size: 1rem; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 8px; margin-bottom: 24px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                <i class="las la-apple-alt" style="font-size: 1.4rem;"></i> View Clinical Diet Plan
            </button>
            
            <!-- Dynamic BW Scale Control -->
            <div class="card" style="background: linear-gradient(145deg, var(--bg-card), rgba(59, 130, 246, 0.1)); padding: 20px; border-radius: var(--radius-md); margin-bottom: 24px; border: 1px solid rgba(59, 130, 246, 0.3);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                    <h3 style="font-size: 1.2rem; color: var(--accent-primary);"><i class="las la-weight"></i> Weight Tracker</h3>
                    <span style="font-size: 0.8rem; color: var(--text-secondary);">Recalibrates Lifts</span>
                </div>
                <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 16px;">Log your bodyweight weekly. The AI Coach will instantly adjust your Suggested Lifting Weights mathematically to match your mass!</p>
                <button onclick="logBodyweight()" style="background: var(--accent-primary); color: white; border: none; width: 100%; padding: 16px; border-radius: var(--radius-md); font-weight: 700; font-size: 1rem; cursor: pointer;">
                    Log Current Bodyweight
                </button>
            </div>
            
            <div class="card" style="background: linear-gradient(145deg, var(--bg-card), rgba(245, 158, 11, 0.1)); padding: 20px; border-radius: var(--radius-md); margin-bottom: 24px; border: 1px solid rgba(245, 158, 11, 0.3);">
                <h3 style="font-size: 1.2rem; margin-bottom: 12px; color: #FBBF24;"><i class="las la-graduation-cap"></i> Graduate Phase</h3>
                <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 16px;">After completing 3 months, recalculate Phase 2 based on your squat gains.</p>
                <button onclick="upgradeToPhase2()" style="background: #F59E0B; color: var(--bg-main); border: none; width: 100%; padding: 16px; border-radius: var(--radius-md); font-weight: 700; font-size: 1rem; cursor: pointer;">
                    Unlock Phase 2 (Months 4-6)
                </button>
            </div>
            
            <div style="margin-top: 32px; border-top: 1px solid rgba(248, 113, 113, 0.2); padding-top: 24px; text-align: center;">
                <button onclick="if(confirm('Are you absolutely sure you want to completely wipe all history and restart from Day 1?')) { localStorage.clear(); window.location.reload(); }" style="background: transparent; color: #F87171; border: 1px solid rgba(248, 113, 113, 0.5); padding: 12px 24px; border-radius: var(--radius-md); font-size: 0.85rem; font-weight: 600; cursor: pointer;">
                    <i class="las la-trash"></i> Factory Reset Tracker
                </button>
            </div>
        </div>

        <!-- Full Screen Diet Modal -->
        <div id="diet-modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100vh; background: var(--bg-main); z-index: 100; overflow-y: auto; padding: 24px; padding-bottom: 80px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; margin-top: 20px;">
                <div>
                    <h2 style="font-size: 1.8rem; color: var(--success); margin-bottom: 4px;">Diet Protocol</h2>
                    <span style="font-size: 0.75rem; background: rgba(34, 197, 94, 0.2); color: var(--success); padding: 4px 8px; border-radius: 12px; font-weight: bold;">Anitha Shree S.</span>
                </div>
                <i class="las la-times" onclick="toggleDietModal()" style="font-size: 2rem; color: var(--text-secondary); cursor: pointer; background: var(--bg-card); padding: 8px; border-radius: 50%;"></i>
            </div>
            
            <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 24px;">Low Carb, High Protein • Goal: Weight Loss • Non-Veg</p>
            
            <div style="display: flex; flex-direction: column; gap: 16px;">
                
                <!-- Early Morning -->
                <div style="background: var(--bg-card); border-left: 4px solid var(--accent-secondary); border-radius: var(--radius-md); padding: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span style="font-weight: bold; font-size: 1.1rem; color: var(--accent-secondary);">Early Morning</span>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">6–7 am</span>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Choose One:</p>
                    <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; margin-bottom: 12px; line-height: 1.5;">
                        <li>Warm water + 1 tsp soaked chia or flax seeds</li>
                        <li>Warm water + 5 soaked almonds</li>
                        <li>Jeera water (1 tsp boiled & strained)</li>
                        <li>Lemon water (no sugar)</li>
                    </ul>
                    <div style="background: rgba(255,255,255,0.05); padding: 8px; border-radius: 4px; font-size: 0.8rem;">
                        <strong>Exchange:</strong> Chia ↔ flax seeds (1 tsp). Almonds ↔ walnuts (2 halves)
                    </div>
                </div>

                <!-- Breakfast -->
                <div style="background: var(--bg-card); border-left: 4px solid var(--accent-secondary); border-radius: var(--radius-md); padding: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span style="font-weight: bold; font-size: 1.1rem; color: var(--accent-secondary);">Breakfast</span>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">8–9 am</span>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Choose One:</p>
                    <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; margin-bottom: 12px; line-height: 1.5;">
                        <li>Vegetable omelette (2 eggs) + sautéed veggies</li>
                        <li>Moong dal chilla (2 small) + mint chutney</li>
                        <li>Paneer bhurji (½ cup) + vegetables</li>
                        <li>Sprouts usal (moong/matki)</li>
                        <li>Besan chilla (2 small)</li>
                    </ul>
                    <div style="background: rgba(255,255,255,0.05); padding: 8px; border-radius: 4px; font-size: 0.8rem;">
                        <strong>Exchange:</strong> Eggs ↔ paneer ↔ tofu ↔ sprouts. Moong dal ↔ besan. Chutney: coconut ↔ mint/coriander (limited).
                    </div>
                </div>

                <!-- Mid-Morning -->
                <div style="background: var(--bg-card); border-left: 4px solid var(--accent-secondary); border-radius: var(--radius-md); padding: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span style="font-weight: bold; font-size: 1.1rem; color: var(--accent-secondary);">Mid-Morning</span>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">11–12 pm</span>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Choose One:</p>
                    <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; line-height: 1.5; margin-bottom: 8px;">
                        <li>Guava / apple / pear (1 medium)</li>
                        <li>Papaya (1 cup)</li>
                        <li>Pomegranate (½ cup)</li>
                        <li>Buttermilk (plain, unsalted)</li>
                    </ul>
                    <span style="font-size: 0.8rem; color: #FBBF24;">Note: Prefer whole fruits; avoid juices.</span>
                </div>

                <!-- Lunch -->
                <div style="background: var(--bg-card); border-left: 4px solid var(--accent-secondary); border-radius: var(--radius-md); padding: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span style="font-weight: bold; font-size: 1.1rem; color: var(--accent-secondary);">Lunch (Main Meal)</span>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">1–2 pm</span>
                    </div>
                    <div style="margin-bottom: 12px; font-size: 0.85rem; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 12px;">
                        <strong>Plate Method:</strong><br>
                        Carbs: ½–1 cup cooked (jowar, bajra, brown rice – optional)<br>
                        Protein: 1 portion<br>
                        Vegetables: 2 cups (1 leafy veg compulsory)
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Options:</p>
                    <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; margin-bottom: 12px; line-height: 1.5;">
                        <li>Jowar bhakri + chicken curry (100g) + bhindi sabzi</li>
                        <li>Brown rice (small portion) + fish curry + cabbage bhaji</li>
                        <li>2 multigrain rotis + egg curry (2 eggs) + lauki sabzi</li>
                        <li>Bajra bhakri + rajma usal + spinach bhaji</li>
                        <li>Rice (small) + varan + vegetable bhaji + curd (½ cup)</li>
                    </ul>
                    <div style="background: rgba(255,255,255,0.05); padding: 8px; border-radius: 4px; font-size: 0.8rem;">
                        <strong>Exchange:</strong> Rice ↔ jowar ↔ bajra. Chicken ↔ fish ↔ egg ↔ rajma ↔ chole. Spinach ↔ methi ↔ amaranth ↔ cabbage.
                    </div>
                </div>

                <!-- Evening Snack -->
                <div style="background: var(--bg-card); border-left: 4px solid var(--accent-secondary); border-radius: var(--radius-md); padding: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span style="font-weight: bold; font-size: 1.1rem; color: var(--accent-secondary);">Evening Snack</span>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">4:30–5:30 pm</span>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Choose One:</p>
                    <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; margin-bottom: 12px; line-height: 1.5;">
                        <li>Sprouts chaat with lemon</li>
                        <li>Roasted chana (handful)</li>
                        <li>Roasted makhana (1 cup)</li>
                        <li>Vegetable soup</li>
                        <li>Paneer cubes (50g)</li>
                    </ul>
                    <span style="font-size: 0.85rem;"><strong>Drink:</strong> Green tea / herbal tea (no sugar)</span>
                </div>

                <!-- Dinner -->
                <div style="background: var(--bg-card); border-left: 4px solid var(--accent-secondary); border-radius: var(--radius-md); padding: 16px; border: 1px solid rgba(248, 113, 113, 0.3);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span style="font-weight: bold; font-size: 1.1rem; color: var(--accent-secondary);">Dinner</span>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">7–8 pm</span>
                    </div>
                    <span style="display: inline-block; background: rgba(248, 113, 113, 0.2); color: #F87171; font-size: 0.75rem; padding: 4px 8px; border-radius: 4px; font-weight: bold; margin-bottom: 12px;">Strictly avoid rice, non-veg, sugar, jaggery, fried foods.</span>
                    <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Choose One:</p>
                    <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; line-height: 1.5;">
                        <li>2 chapati (multigrain) + mixed veg sabzi + dal</li>
                        <li>Paneer/tofu stir-fry (½ cup) + salad</li>
                        <li>Vegetable dal + sautéed vegetables</li>
                        <li>Vegetable soup + 1 small roti</li>
                        <li>Stuffed vegetable paratha (dry) + curd</li>
                    </ul>
                </div>

                <!-- Bedtime -->
                <div style="background: var(--bg-card); border-left: 4px solid var(--accent-secondary); border-radius: var(--radius-md); padding: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span style="font-weight: bold; font-size: 1.1rem; color: var(--accent-secondary);">Bedtime</span>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">9:30–10 pm</span>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.8rem; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">Choose One:</p>
                    <ul style="margin: 0; padding-left: 20px; font-size: 0.9rem; line-height: 1.5;">
                        <li>Warm turmeric milk (low-fat)</li>
                        <li>Plain warm milk</li>
                        <li>Cumin or cinnamon tea</li>
                    </ul>
                </div>
                
            </div>
        </div>
    `;
}

window.toggleDietModal = function() {
    const modal = document.getElementById('diet-modal');
    if (modal) {
        modal.style.display = modal.style.display === 'none' ? 'block' : 'none';
        if (modal.style.display === 'block') window.scrollTo(0,0);
    }
}

window.logBodyweight = function() {
    const input = prompt("Enter your current body weight (kg):", state.user.bodyweightHistory[0].weight);
    if(!input) return;
    const bw = parseFloat(input);
    if(isNaN(bw) || bw < 40 || bw > 200) return alert("Please enter a valid weight in kg.");
    
    // Log it
    state.user.bodyweightHistory.unshift({
        date: new Date().toLocaleDateString(),
        weight: bw
    });
    
    // Core AI Magic: Recalibrate the entire plan!
    state.user.plan = buildPhase1Plan(bw);
    
    // Set correct today's workout again
    const historyCount = state.user.history ? state.user.history.length : 0;
    state.todaysWorkout = state.user.plan[historyCount % state.user.plan.length];
    
    localStorage.setItem('workout_user', JSON.stringify(state.user));
    
    playTone(600, 'sine', 0.2);
    alert("Weight logged! Your AI Coach has completely recalibrated all of your Suggested Lifting Weights mathematically based on your new " + bw + "kg bodyweight!");
    navigate('profile');
}

// -----------------------------------------
// Active Workout Engine & Actions
// -----------------------------------------
window.startWorkout = function() {
    state.activeWorkout = JSON.parse(JSON.stringify(state.todaysWorkout)); 
    state.activeWorkout.currentExerciseIndex = 0;
    navigate('workout_active');
}

function renderActiveWorkout(container) {
    const workout = state.activeWorkout;
    const currentEx = workout.exercises[workout.currentExerciseIndex];
    const isLastEx = workout.currentExerciseIndex === workout.exercises.length - 1;
    const progressPercent = Math.round(((workout.currentExerciseIndex) / workout.exercises.length) * 100);
    
    let setsHTML = '';
    let numSets = parseInt(currentEx.sets, 10) || 1;

    for(let i=0; i<numSets; i++) {
        setsHTML += `
            <div style="display: flex; align-items: center; justify-content: space-between; background: var(--bg-main); border: 1px solid var(--bg-card-hover); padding: 16px; border-radius: var(--radius-sm); margin-bottom: 12px;">
                <span style="color: var(--text-secondary); font-weight: bold; width: 30px; font-size: 1.1rem;">${i+1}</span>
                <input type="text" value="${currentEx.suggestedWeight || ''}" placeholder="${currentEx.weightUnit || 'kg'}" style="background: rgba(255,255,255,0.05); border: none; color: white; width: 70px; font-size: 1.1rem; text-align: center; border-radius: 4px; padding: 4px;" />
                <input type="text" value="${currentEx.reps}" style="background: rgba(255,255,255,0.05); border: none; color: white; width: 80px; font-size: 1.1rem; text-align: center; border-radius: 4px; padding: 4px;" />
                <button class="set-btn" onclick="logSet(this, ${i === numSets - 1}, ${isLastEx})" style="background: var(--bg-card-hover); border: none; width: 44px; height: 44px; border-radius: 50%; color: white; font-size: 1.4rem; cursor: pointer;">
                    <i class="las la-check"></i>
                </button>
            </div>
        `;
    }

    container.innerHTML = `
        <div style="display: flex; flex-direction: column; height: 100vh;">
            <div style="padding: 16px 24px; background: var(--bg-card); z-index: 5;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                    <i class="las la-times" onclick="if(confirm('End early? Logs will not be saved.')) navigate('dashboard')" style="font-size: 1.8rem; color: var(--text-secondary); cursor: pointer;"></i>
                    <div style="text-align: center;">
                        <p style="color: var(--accent-primary); font-size: 0.8rem; font-weight: bold; text-transform: uppercase;">Exercise ${workout.currentExerciseIndex + 1} of ${workout.exercises.length}</p>
                        <h3 style="font-size: 1rem; margin: 0;">${workout.name}</h3>
                    </div>
                    <span style="font-weight:bold; color:var(--text-secondary);">${progressPercent}%</span>
                </div>
                <div style="height: 6px; background: var(--bg-main); width: 100%; border-radius: 3px; overflow: hidden;">
                    <div style="height: 100%; width: ${progressPercent}%; background: var(--success);"></div>
                </div>
            </div>
            
            <div id="rest-timer" class="hidden" style="background: var(--accent-primary); color: white; text-align: center; padding: 12px; font-weight: bold; font-size: 1.2rem;">
                <i class="las la-stopwatch" style="animation: pulse 1s infinite;"></i> Rest: <span id="time-left">60</span>s
            </div>

            <div style="flex: 1; overflow-y: auto; padding: 24px;">
                <h1 style="font-size: 2.2rem; margin-bottom: 8px;">${currentEx.name}</h1>
                <p style="color: var(--accent-secondary); margin-bottom: 32px; font-size: 1.1rem; font-weight: 600;">
                    Target: ${currentEx.sets} sets x ${currentEx.reps}
                </p>
                <div style="margin-bottom: 32px;">${setsHTML}</div>
            </div>
            
            <div style="padding: 24px; background: var(--bg-card);">
                <button onclick="${isLastEx ? "finishWorkout()" : "nextExercise()"}" style="background: ${isLastEx ? "var(--success)" : "var(--bg-card-hover)"}; color: white; width: 100%; border: none; padding: 18px; border-radius: var(--radius-md); font-weight: 700; font-size: 1.1rem; cursor: pointer;">
                    ${isLastEx ? '<i class="las la-trophy"></i> Complete & Save Log' : 'Skip Rest & Next Exercise <i class="las la-arrow-right"></i>'}
                </button>
            </div>
        </div>
        <style> @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.1); } 100% { transform: scale(1); } } </style>
    `;
}

const playTone = (freq, type, duration) => {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = type;
        oscillator.frequency.value = freq;
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + duration);
    } catch(e) {}
};

window.logSet = function(btn, isLastSet, isLastEx) {
    if(btn.style.background === 'var(--success)') return;
    btn.style.background = 'var(--success)';
    btn.innerHTML = '<i class="las la-check-double"></i>';
    
    if(navigator.vibrate) navigator.vibrate(50);
    playTone(600, 'sine', 0.1);
    
    const allDone = Array.from(document.querySelectorAll('.set-btn')).every(b => b.style.background === 'var(--success)');
    if (allDone) startRestTimer(90, true, isLastEx); 
    else startRestTimer(90, false, false);
}

window.startRestTimer = function(seconds, autoAdvance, isLastEx) {
    const timerUI = document.getElementById('rest-timer');
    const timeSpan = document.getElementById('time-left');
    if(!timerUI || !timeSpan) return;
    if(state.timer.interval) clearInterval(state.timer.interval);
    
    state.timer.timeLeft = seconds;
    timerUI.classList.remove('hidden');
    timeSpan.innerText = state.timer.timeLeft;
    
    state.timer.interval = setInterval(() => {
        state.timer.timeLeft -= 1;
        timeSpan.innerText = state.timer.timeLeft;
        if(state.timer.timeLeft <= 0) {
            clearInterval(state.timer.interval);
            timerUI.classList.add('hidden');
            
            playTone(800, 'square', 0.5);
            if(navigator.vibrate) navigator.vibrate([200, 100, 200]); 
            
            if(autoAdvance) {
                if (isLastEx) finishWorkout();
                else nextExercise();
            }
        }
    }, 1000);
}

window.nextExercise = function() {
    state.activeWorkout.currentExerciseIndex++;
    if(state.timer.interval) clearInterval(state.timer.interval);
    navigate('workout_active');
}

window.finishWorkout = function() {
    if(state.timer.interval) clearInterval(state.timer.interval);
    
    const now = new Date();
    const rawDateStr = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    const dateFormatted = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    
    state.user.history.unshift({
        rawDate: rawDateStr,
        dateFormatted: dateFormatted,
        name: state.activeWorkout.name,
        category: state.activeWorkout.category
    });
    
    const historyCount = state.user.history.length;
    state.todaysWorkout = state.user.plan[historyCount % state.user.plan.length];
    
    localStorage.setItem('workout_user', JSON.stringify(state.user));
    playTone(523.25, 'sine', 0.1); setTimeout(() => playTone(659.25, 'sine', 0.1), 100); setTimeout(() => playTone(783.99, 'sine', 0.3), 200);
    
    navigate('history');
}

window.upgradeToPhase2 = function() {
    alert("Phase 2 Unlock Triggered. Transition framework complete!");
}

document.addEventListener('DOMContentLoaded', init);
