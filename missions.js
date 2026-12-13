import * as THREE from 'three';
import { attachEdgeTrim, attachHullOutline } from './materials.js?v=20261212g';

function makeMesh(geom, mat, { hull = 0, edges = false, castShadow = true } = {}) {
  const m = new THREE.Mesh(geom, mat);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  if (hull > 0) attachHullOutline(m, hull);
  if (edges) attachEdgeTrim(m, 26);
  return m;
}

const CAMPAIGN_STORAGE_KEY = 'doombots_campaign_progress_v1';

/**
 * 8 Escalating Bengaluru Campaign Levels with Progressive Sector Unlocks.
 */
export const LEVEL_CATALOG = [
  {
    level: 1,
    title: 'AECS & CMRIT First Response',
    district: 'AECS Layout & CMRIT Campus',
    unlocksLabel: 'CMRIT Arch, Red-Earth Ground & Solar Microgrid',
    difficulty: 'EASY',
    taskCountLabel: '1 Multi-Stage Task',
    timeLimitSec: 200,
    spawnZone: 'cmrit',
    timePreset: 'Morning',
    rainDefault: false,
  },
  {
    level: 2,
    title: 'ORR Tech & Hospital Corridor',
    district: 'Marathahalli & Intel ORR Campus',
    unlocksLabel: 'Intel Twin Towers, Police, Hospital & Fire Rescue',
    difficulty: 'EASY+',
    taskCountLabel: '2 Tasks · Moderate Traffic',
    timeLimitSec: 215,
    spawnZone: 'intel',
    timePreset: 'Afternoon',
    rainDefault: false,
  },
  {
    level: 3,
    title: 'Silk Board & Koramangala Link',
    district: 'Silk Board Flyover & Koramangala',
    unlocksLabel: 'Silk Board Multi-Level Flyover & Sony World Junction',
    difficulty: 'MEDIUM',
    taskCountLabel: '2 Tasks · Crash & Grid',
    timeLimitSec: 225,
    spawnZone: 'silkboard',
    timePreset: 'Afternoon',
    rainDefault: false,
  },
  {
    level: 4,
    title: 'Bellandur & Electronic City',
    district: 'Bellandur Lake & Electronic City',
    unlocksLabel: 'Bellandur Sluice & E-City Elevated Toll Expressway',
    difficulty: 'MEDIUM+',
    taskCountLabel: '3 Tasks · Fire & Rescue',
    timeLimitSec: 245,
    spawnZone: 'bellandur',
    timePreset: 'Golden Sunset',
    rainDefault: false,
  },
  {
    level: 5,
    title: 'KR Market & Lalbagh Monsoon',
    district: 'Lalbagh Botanical Garden & KR Market',
    unlocksLabel: 'Lalbagh Glasshouse Dome & KR Market Flower Arches',
    difficulty: 'HARD',
    taskCountLabel: '3 Tasks · Heavy Monsoon',
    timeLimitSec: 255,
    spawnZone: 'krmarket',
    timePreset: 'Golden Sunset',
    rainDefault: true,
  },
  {
    level: 6,
    title: 'Seat of Power & Royal Heritage',
    district: 'Vidhana Soudha, Majestic & Bangalore Palace',
    unlocksLabel: 'Vidhana Soudha, Majestic KBS & Tudor Bangalore Palace',
    difficulty: 'HARD+',
    taskCountLabel: '4 Tasks · Multi-District',
    timeLimitSec: 275,
    spawnZone: 'vidhana',
    timePreset: 'Night',
    rainDefault: false,
  },
  {
    level: 7,
    title: 'Hebbal Multi-Tier Loop Crisis',
    district: 'Hebbal Lake & Multi-Tier Flyover',
    unlocksLabel: 'Hebbal Lakefront & Stacked Multi-Loop Flyover',
    difficulty: 'EXPERT',
    taskCountLabel: '4 Timed Tasks · Heavy Traffic',
    timeLimitSec: 270,
    spawnZone: 'hebbal',
    timePreset: 'Night',
    rainDefault: true,
  },
  {
    level: 8,
    title: 'Citywide Monsoon Storm Finale',
    district: 'All Bengaluru Sectors',
    unlocksLabel: 'Full-City Multi-Agency OpenVINO Smart Grid',
    difficulty: 'NIGHTMARE',
    taskCountLabel: '5 Timed Tasks · Storm Cascade',
    timeLimitSec: 300,
    spawnZone: 'fire',
    timePreset: 'Midnight',
    rainDefault: true,
  },
];

/**
 * Escalating multi-task crisis missions distributed across the 8 Bengaluru Campaign Levels.
 */
export const MISSION_CATALOG = [
  // ================= LEVEL 1 (1 TASK): CMRIT STORM-DRAIN & SOLAR MICROGRID =================
  {
    id: 1,
    level: 1,
    title: 'CMRIT Drain Unclogging & Solar Microgrid Reset',
    zone: 'CMRIT AECS Layout',
    type: 'drain',
    tool: 'debris',
    anim: 'repair_kneel',
    duration: 4.0,
    timePreset: 'Morning',
    rainDefault: false,
    timeLimitSec: 200,
    x: 460,
    z: -492,
    workOffset: { x: -1.65, z: 0.4, yaw: -Math.PI * 0.5 },
    hazard: { radius: 8, type: 'flood' },
    actionDesc: 'Clear clogged CMRIT storm-drain grate & crank pump wheel',
    stage2: {
      x: 432,
      z: -516,
      zone: 'CMRIT Solar Microgrid',
      tool: 'wrench',
      anim: 'repair_hands',
      duration: 3.6,
      workOffset: { x: 0, z: 1.35, yaw: 0 },
      actionDesc: 'Reset CMRIT solar microgrid breaker & rescue coder Kavya',
    },
    recruitMember: 'kavya',
    recruitName: 'Kavya (Robotics & Drone Coder)',
    dispatchMsg:
      'Dispatch Priya: Level 1 Dispatch — Clear the clogged storm-drain outside CMRIT Main Gate, then reset the solar microgrid breaker to rescue Kavya!',
    recruitMsg:
      "Kavya joined the Squad! 'Solar microgrid synced! My OpenVINO visor telemetry is online for Level 2!'",
    squadAssist: false,
  },

  // ================= LEVEL 2 (2 TASKS): INTEL ORR COOLING & HOSPITAL CORRIDOR =================
  {
    id: 2,
    level: 2,
    title: 'Intel ORR Campus Edge-Server Cooling Sync',
    zone: 'Intel ORR Campus',
    type: 'cabinet',
    tool: 'wrench',
    anim: 'repair_hands',
    duration: 3.9,
    timePreset: 'Afternoon',
    rainDefault: false,
    timeLimitSec: 215,
    x: 24,
    z: 150,
    workOffset: { x: 0, z: 1.35, yaw: 0 },
    hazard: { radius: 5.5, type: 'spark' },
    actionDesc: 'Open server cabinet & sync liquid-cooling controller',
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Level 2 — Thermal spike at Intel ORR R&D Campus! Sync the edge-server cooling controller, then clear the Hospital Green Corridor!',
    squadAssist: true,
  },
  {
    id: 3,
    level: 2,
    title: 'Hospital Green-Corridor Organ & ICU Ambulance Escort',
    zone: 'ORR Hospital Approach',
    type: 'hospital_escort',
    tool: 'crowbar',
    anim: 'repair_push',
    duration: 3.4,
    timePreset: 'Afternoon',
    rainDefault: false,
    timeLimitSec: 215,
    x: 270,
    z: 10,
    workOffset: { x: 0, z: 2.35, yaw: 0 },
    hazard: { radius: 7.5, type: 'crash' },
    actionDesc: 'Breach blocked Hospital divider & toggle Green Corridor [G]',
    stage2: {
      x: 345,
      z: 56,
      zone: 'Bengaluru General Hospital',
      tool: 'wrench',
      anim: 'repair_hands',
      duration: 2.6,
      workOffset: { x: 0, z: 1.5, yaw: 0 },
      actionDesc: 'Sync ICU triage dock & guide ambulance into Hospital bay',
    },
    impact: { commuters: 16, gridlockHours: 30, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: ICU ORGAN ESCORT! Breach the ORR lane block and guide the ambulance straight into Bengaluru General Hospital!',
    squadAssist: true,
  },

  // ================= LEVEL 3 (2 TASKS): SILK BOARD CRASH & KORAMANGALA SIGNAL =================
  {
    id: 4,
    level: 3,
    title: 'Silk Board Flyover Multi-Car Crash Push-Clearance',
    zone: 'Silk Board Junction',
    type: 'pileup',
    tool: 'none',
    anim: 'repair_push',
    duration: 4.2,
    timePreset: 'Afternoon',
    rainDefault: false,
    timeLimitSec: 225,
    x: -302,
    z: 65,
    workOffset: { x: 0, z: 3.1, yaw: 0 },
    hazard: { radius: 7, type: 'crash' },
    actionDesc: 'Push collided cars off Hosur lane & rescue Arjun',
    recruitMember: 'arjun',
    recruitName: 'Arjun (Mechanical & Crane Specialist)',
    dispatchMsg:
      'Dispatch Priya: Level 3 — Multi-car pileup at Silk Board Flyover! Push the wreckage clear to rescue mechanic Arjun!',
    recruitMsg:
      "Arjun joined the Squad! 'Heavy rig online! Let's fix that shorted signal box down in Koramangala!'",
    squadAssist: true,
  },
  {
    id: 5,
    level: 3,
    title: 'Koramangala Sony World Shorted Signal Box Rewiring',
    zone: 'Koramangala Sony World',
    type: 'signal',
    tool: 'wrench',
    anim: 'repair_hands',
    duration: 4.1,
    timePreset: 'Afternoon',
    rainDefault: false,
    timeLimitSec: 225,
    x: -295,
    z: 385,
    workOffset: { x: 0, z: 1.35, yaw: 0 },
    hazard: { radius: 6.0, type: 'spark' },
    actionDesc: 'Rewire shorted Sony World smart-signal PLC cabinet',
    impact: { commuters: 14, gridlockHours: 34, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Sony World Junction signals in Koramangala are arcing red! Rewire the live PLC busbar!',
    squadAssist: true,
  },

  // ================= LEVEL 4 (3 TASKS): BELLANDUR SLUICE, E-CITY FIRE & RESCUE =================
  {
    id: 6,
    level: 4,
    title: 'Bellandur Lakefront Timed Storm-Surge Sluice Crank',
    zone: 'Bellandur Lakefront',
    type: 'sluice',
    tool: 'none',
    anim: 'repair_crank',
    duration: 4.2,
    timePreset: 'Golden Sunset',
    rainDefault: false,
    timeLimitSec: 245,
    x: 335,
    z: 148,
    workOffset: { x: 0, z: 1.45, yaw: 0 },
    hazard: { radius: 9, type: 'flood' },
    actionDesc: 'Crank Bellandur lakefront sluice wheel to relieve spillwall',
    impact: { commuters: 10, gridlockHours: 14, floodKL: 95 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Level 4 — Bellandur spillwall is cresting! Crank the lakeside sluice wheel, then race south to Electronic City!',
    squadAssist: true,
  },
  {
    id: 7,
    level: 4,
    title: 'Electronic City Expressway Transformer Fire Suppression',
    zone: 'Electronic City Toll Plaza',
    type: 'fire',
    tool: 'extinguisher',
    anim: 'repair_extinguish',
    duration: 4.4,
    timePreset: 'Golden Sunset',
    rainDefault: false,
    timeLimitSec: 245,
    x: -306,
    z: 506,
    workOffset: { x: 0, z: 3.1, yaw: 0 },
    hazard: { radius: 8.5, type: 'fire' },
    actionDesc: 'Suppress E-City gantry transformer blaze with CO2 & back up Vikram',
    recruitMember: 'vikram',
    recruitName: 'Vikram (Ex-Fire & Hazmat Responder)',
    dispatchMsg:
      'Dispatch Priya: High-voltage transformer blaze at Electronic City Toll Plaza! Ex-firefighter Vikram needs CO2 suppression support!',
    recruitMsg:
      "Vikram joined the Squad! 'Blaze knocked down! All 4 Bengaluru Rescue Squad specialists are now active!'",
    squadAssist: true,
  },
  {
    id: 8,
    level: 4,
    title: 'Electronic City Toll Plaza Commuter Rescue & Barrier Breach',
    zone: 'Electronic City Expressway',
    type: 'ambulance',
    tool: 'crowbar',
    anim: 'repair_push',
    duration: 3.8,
    timePreset: 'Golden Sunset',
    rainDefault: false,
    timeLimitSec: 245,
    x: -322,
    z: 486,
    workOffset: { x: 0, z: 2.35, yaw: 0 },
    hazard: { radius: 7.5, type: 'crash' },
    actionDesc: 'Heave fallen expressway barriers & evacuate trapped commuters',
    impact: { commuters: 20, gridlockHours: 36, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Commuter shuttle pinned behind fallen toll lane dividers! Pry the blocks clear and reopen the elevated expressway!',
    squadAssist: true,
  },

  // ================= LEVEL 5 (3 TASKS, HEAVY MONSOON): KR MARKET & LALBAGH =================
  {
    id: 9,
    level: 5,
    title: 'KR Market Fallen Banyan Tree & Live Feeder Clearance',
    zone: 'KR Market',
    type: 'banyan',
    tool: 'saw',
    anim: 'repair_saw',
    duration: 4.5,
    timePreset: 'Golden Sunset',
    rainDefault: true,
    timeLimitSec: 255,
    x: -675,
    z: 512,
    workOffset: { x: -2.1, z: 1.1, yaw: -Math.PI * 0.35 },
    hazard: { radius: 8, type: 'spark' },
    actionDesc: 'Saw storm-felled banyan limbs & safely hook live wire at KR Market',
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Level 5 — Heavy monsoon squall downed a banyan across KR Market arches! Saw the limbs clear and secure the feeder!',
    squadAssist: true,
  },
  {
    id: 10,
    level: 5,
    title: 'KR Market Flower Bazaar Storm-Drain Flood Clearance',
    zone: 'KR Market',
    type: 'drain',
    tool: 'debris',
    anim: 'repair_kneel',
    duration: 4.2,
    timePreset: 'Golden Sunset',
    rainDefault: true,
    timeLimitSec: 255,
    x: -705,
    z: 540,
    workOffset: { x: -1.65, z: 0.4, yaw: -Math.PI * 0.5 },
    hazard: { radius: 8.5, type: 'flood' },
    actionDesc: 'Pull flower-market debris from blocked KR Market storm grate',
    impact: { commuters: 15, gridlockHours: 22, floodKL: 95 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Flash flooding hitting KR Market stalls! Unclog the main archway drain before water floods the market square!',
    squadAssist: true,
  },
  {
    id: 11,
    level: 5,
    title: 'Lalbagh Glasshouse Floodwater Pump Activation',
    zone: 'Lalbagh Botanical Garden',
    type: 'sluice',
    tool: 'none',
    anim: 'repair_crank',
    duration: 4.3,
    timePreset: 'Golden Sunset',
    rainDefault: true,
    timeLimitSec: 255,
    x: -678,
    z: 342,
    workOffset: { x: 0, z: 1.45, yaw: 0 },
    hazard: { radius: 8.5, type: 'flood' },
    actionDesc: 'Crank Lalbagh stormwater floodgate & activate botanical pump',
    impact: { commuters: 12, gridlockHours: 18, floodKL: 110 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Monsoon runoff pooling outside Lalbagh Glasshouse! Crank the main botanical floodwater pump valve open!',
    squadAssist: true,
  },

  // ================= LEVEL 6 (4 TASKS): VIDHANA SOUDHA, MAJESTIC & PALACE =================
  {
    id: 12,
    level: 6,
    title: 'Vidhana Soudha Power Grid Stabilization',
    zone: 'Vidhana Soudha',
    type: 'grid_sync',
    tool: 'wrench',
    anim: 'repair_hands',
    duration: 4.1,
    timePreset: 'Night',
    rainDefault: false,
    timeLimitSec: 275,
    x: -642,
    z: -458,
    workOffset: { x: 0, z: 1.35, yaw: 0 },
    hazard: { radius: 6.5, type: 'spark' },
    actionDesc: 'Synchronize Vidhana Soudha heritage power grid relay',
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Level 6 — Voltage brownout at Vidhana Soudha! Stabilize the main granite wing relay, then clear Majestic & Bangalore Palace!',
    squadAssist: true,
  },
  {
    id: 13,
    level: 6,
    title: 'Vidhana Soudha Heritage Substation Blaze Suppression',
    zone: 'Vidhana Soudha',
    type: 'fire',
    tool: 'extinguisher',
    anim: 'repair_extinguish',
    duration: 4.2,
    timePreset: 'Night',
    rainDefault: false,
    timeLimitSec: 275,
    x: -702,
    z: -460,
    workOffset: { x: 0, z: 3.1, yaw: 0 },
    hazard: { radius: 8.0, type: 'fire' },
    actionDesc: 'Douse smoking step-down transformer protecting Vidhana facade',
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: West wing feeder transformer smoking beside Vidhana Soudha steps! Suppress the fire with CO2!',
    squadAssist: true,
  },
  {
    id: 14,
    level: 6,
    title: 'Majestic KBS Terminal Stalled Bus Pileup Clearance',
    zone: 'Majestic KBS Terminal',
    type: 'bus_clear',
    tool: 'crowbar',
    anim: 'repair_push',
    duration: 4.3,
    timePreset: 'Night',
    rainDefault: false,
    timeLimitSec: 275,
    x: -845,
    z: -475,
    workOffset: { x: 0, z: 2.6, yaw: 0 },
    hazard: { radius: 7.5, type: 'crash' },
    actionDesc: 'Pry jammed barriers & push stalled BMTC coach out of Majestic bay',
    impact: { commuters: 26, gridlockHours: 44, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Kempegowda Bus Station (Majestic) terminal bays are jammed! Clear the disabled BMTC coach immediately!',
    squadAssist: true,
  },
  {
    id: 15,
    level: 6,
    title: 'Bangalore Palace Perimeter Storm-Surge Barrier Lock',
    zone: 'Bangalore Palace',
    type: 'sluice',
    tool: 'none',
    anim: 'repair_crank',
    duration: 4.2,
    timePreset: 'Night',
    rainDefault: false,
    timeLimitSec: 275,
    x: -660,
    z: -700,
    workOffset: { x: 0, z: 1.45, yaw: 0 },
    hazard: { radius: 8.5, type: 'flood' },
    actionDesc: 'Crank Bangalore Palace courtyard storm-surge barrier lock',
    impact: { commuters: 12, gridlockHours: 20, floodKL: 85 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Storm runoff surging toward Bangalore Palace Tudor courtyard! Lock down the perimeter storm-surge barrier!',
    squadAssist: true,
  },

  // ================= LEVEL 7 (4 TIMED TASKS): HEBBAL FLYOVER & HEAVY TRAFFIC =================
  {
    id: 16,
    level: 7,
    title: 'Hebbal Multi-Tier Flyover Multi-Vehicle Rescue',
    zone: 'Hebbal Flyover',
    type: 'pileup',
    tool: 'none',
    anim: 'repair_push',
    duration: 4.2,
    timePreset: 'Night',
    rainDefault: true,
    timeLimitSec: 270,
    x: -306,
    z: -650,
    workOffset: { x: 0, z: 3.1, yaw: 0 },
    hazard: { radius: 7.5, type: 'crash' },
    actionDesc: 'Heave multi-car pileup clear of Hebbal Multi-Tier Flyover ramp',
    impact: { commuters: 20, gridlockHours: 48, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Level 7 — Heavy crash choking the Hebbal Multi-Tier Flyover approach! Clear the lanes fast!',
    squadAssist: true,
  },
  {
    id: 17,
    level: 7,
    title: 'Hebbal Outer Loop Smart-Signal PLC Synchronization',
    zone: 'Hebbal Flyover',
    type: 'signal',
    tool: 'wrench',
    anim: 'repair_hands',
    duration: 4.0,
    timePreset: 'Night',
    rainDefault: true,
    timeLimitSec: 270,
    x: -275,
    z: -775,
    workOffset: { x: 0, z: 1.35, yaw: 0 },
    hazard: { radius: 6.0, type: 'spark' },
    actionDesc: 'Sync airport-corridor smart signal PLC beneath Hebbal loops',
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Airport-bound traffic locked on all-red beneath Hebbal loops! Resync the smart-signal PLC!',
    squadAssist: true,
  },
  {
    id: 18,
    level: 7,
    title: 'Hebbal Lakefront Storm-Surge Sluice & Spillway Relief',
    zone: 'Hebbal Lakefront',
    type: 'sluice',
    tool: 'none',
    anim: 'repair_crank',
    duration: 4.3,
    timePreset: 'Night',
    rainDefault: true,
    timeLimitSec: 270,
    x: -25,
    z: -830,
    workOffset: { x: 0, z: 1.45, yaw: 0 },
    hazard: { radius: 9, type: 'flood' },
    actionDesc: 'Crank Hebbal Lake spillway gate to relieve monsoon surge',
    impact: { commuters: 12, gridlockHours: 20, floodKL: 115 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Hebbal Lake overflow threatening the North Ring Road! Crank the spillway wheel open!',
    squadAssist: true,
  },
  {
    id: 19,
    level: 7,
    title: 'Traffic Police ORR Multi-Vehicle Pileup & Crane Recovery',
    zone: 'Bengaluru Police Corridor',
    type: 'police_pileup',
    tool: 'crowbar',
    anim: 'repair_push',
    duration: 4.1,
    timePreset: 'Night',
    rainDefault: true,
    timeLimitSec: 270,
    x: 192,
    z: -12,
    workOffset: { x: 0, z: 3.0, yaw: 0 },
    hazard: { radius: 7.5, type: 'crash' },
    actionDesc: 'Unhook jammed bumpers with Hoysala patrol & clear ORR',
    impact: { commuters: 18, gridlockHours: 42, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Secondary crash beside Bengaluru Police Station on ORR! Clear the jammed wreckage before gridlock spreads!',
    squadAssist: true,
  },

  // ================= LEVEL 8 (5 TIMED TASKS): CITYWIDE STORM CASCADE FINALE =================
  {
    id: 20,
    level: 8,
    title: 'Fire Station High-Rise Electrical Blaze & Evacuation',
    zone: 'Fire Station Avenue',
    type: 'highrise_fire',
    tool: 'extinguisher',
    anim: 'repair_extinguish',
    duration: 3.8,
    timePreset: 'Midnight',
    rainDefault: true,
    timeLimitSec: 300,
    x: -372,
    z: -222,
    workOffset: { x: 0, z: 3.1, yaw: 0 },
    hazard: { radius: 8.5, type: 'fire' },
    actionDesc: 'Suppress high-rise electrical blaze with CO2 extinguisher',
    stage2: {
      x: -378,
      z: -228,
      zone: 'Fire Station Evac Stairs',
      tool: 'crowbar',
      anim: 'repair_hands',
      duration: 2.6,
      workOffset: { x: 0, z: 1.45, yaw: 0 },
      actionDesc: 'Unlock exterior stairwell latch & evacuate trapped office workers',
    },
    impact: { commuters: 18, gridlockHours: 16, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: LEVEL 8 STORM FINALE — High-rise electrical blaze beside Fire & Rescue! Douse the panel and unlock the escape stairs!',
    squadAssist: true,
  },
  {
    id: 21,
    level: 8,
    title: 'Marathahalli Bridge Storm-Drain Surge Clearance',
    zone: 'Marathahalli Bridge',
    type: 'drain',
    tool: 'debris',
    anim: 'repair_kneel',
    duration: 4.1,
    timePreset: 'Midnight',
    rainDefault: true,
    timeLimitSec: 300,
    x: 544,
    z: -225,
    workOffset: { x: -1.65, z: 0.4, yaw: -Math.PI * 0.5 },
    hazard: { radius: 8, type: 'flood' },
    actionDesc: 'Unclog Marathahalli bridge storm grate & drain approach',
    impact: { commuters: 12, gridlockHours: 22, floodKL: 95 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Midnight cloudburst flooding Marathahalli Bridge! Clear the stormwater grate fast!',
    squadAssist: true,
  },
  {
    id: 22,
    level: 8,
    title: 'ORR VIP Ambulance Corridor & Barrier Breach',
    zone: 'ORR Medical Corridor',
    type: 'ambulance',
    tool: 'crowbar',
    anim: 'repair_push',
    duration: 3.9,
    timePreset: 'Midnight',
    rainDefault: true,
    timeLimitSec: 300,
    x: -55,
    z: -8,
    workOffset: { x: 0, z: 2.35, yaw: 0 },
    hazard: { radius: 7.5, type: 'crash' },
    actionDesc: 'Breach fallen ORR jersey blocks & escort ICU ambulance',
    impact: { commuters: 16, gridlockHours: 28, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: PRIORITY ESCORT! An ICU ambulance is pinned behind fallen ORR median blocks! Breach the barriers now!',
    squadAssist: true,
  },
  {
    id: 23,
    level: 8,
    title: 'Indiranagar 100ft Rd Shorted Signal Box Rewiring',
    zone: 'Indiranagar Link',
    type: 'signal',
    tool: 'wrench',
    anim: 'repair_hands',
    duration: 4.0,
    timePreset: 'Midnight',
    rainDefault: true,
    timeLimitSec: 300,
    x: -235,
    z: -446,
    workOffset: { x: 0, z: 1.35, yaw: 0 },
    hazard: { radius: 5.5, type: 'spark' },
    actionDesc: 'Rewire shorted smart-signal cabinet & restore green phase',
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: Indiranagar 100ft Rd smart-signal PLC locked all-red in the storm — rewire the cabinet!',
    squadAssist: true,
  },
  {
    id: 24,
    level: 8,
    title: 'Intel ORR Campus Master Microgrid Blackout Finale',
    zone: 'Intel ORR Microgrid',
    type: 'grid_sync',
    tool: 'wrench',
    anim: 'repair_hands',
    duration: 4.2,
    timePreset: 'Midnight',
    rainDefault: true,
    timeLimitSec: 300,
    x: 42,
    z: 120,
    workOffset: { x: 0, z: 1.35, yaw: 0 },
    hazard: { radius: 6.5, type: 'spark' },
    actionDesc: 'Sync dual solar-microgrid breakers to bring Bengaluru smart grid online',
    impact: { commuters: 24, gridlockHours: 40, floodKL: 0 },
    recruitMember: null,
    dispatchMsg:
      'Dispatch Priya: FINAL OBJECTIVE — Converge on Intel ORR Microgrid and restore citywide OpenVINO smart-grid power across Bengaluru!',
    squadAssist: true,
  },
];

/**
 * Builds distinct interactive 3D crisis assemblies for each mission type.
 */
function buildMissionAssembly(spec, mats) {
  const root = new THREE.Group();
  root.name = `Mission_${spec.id}_${spec.type}`;

  const statusMat = new THREE.MeshStandardMaterial({
    color: 0xff3b3b,
    emissive: new THREE.Color('#ff2424'),
    emissiveIntensity: 1.6,
  });

  // Ground mission perimeter ring
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xff6b3d,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.1, 28), ringMat);
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.12;
  root.add(ring);

  const state = {
    root,
    ring,
    ringMat,
    statusMat,
    spec,
    stage: 1,
    solved: false,
    updateVisuals: null,
    onSolved: null,
  };

  if (spec.type === 'pileup' || spec.type === 'bus_clear' || spec.type === 'police_pileup') {
    const isBus = spec.type === 'bus_clear';
    const isPolice = spec.type === 'police_pileup';
    const debrisGroup = new THREE.Group();
    root.add(debrisGroup);

    const carMatA = mats.makeToon({
      color: isBus ? 0x1d6fd6 : isPolice ? 0xf4f7fb : 0xe84a43,
    });
    const carMatB = mats.makeToon({ color: 0xf2b729 });

    const vehA = new THREE.Group();
    const bodyW = isBus ? 2.5 : 1.95;
    const bodyH = isBus ? 2.4 : 0.9;
    const bodyL = isBus ? 7.8 : 4.1;
    const bodyA = makeMesh(new THREE.BoxGeometry(bodyW, bodyH, bodyL), carMatA, {
      hull: 0.03,
      edges: true,
    });
    bodyA.position.y = isBus ? 1.45 : 0.72;
    vehA.add(bodyA);
    const bumperA = makeMesh(new THREE.BoxGeometry(bodyW * 0.92, 0.22, 0.16), mats.trussSteel, {
      edges: true,
    });
    bumperA.position.set(0, 0.48, bodyL * 0.5 + 0.06);
    vehA.add(bumperA);
    const wheelMat = mats.makeToon({ color: 0x161a24 });
    const wGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10);
    wGeo.rotateZ(Math.PI * 0.5);
    for (const wx of [-bodyW * 0.48, bodyW * 0.48]) {
      for (const wz of [-bodyL * 0.32, bodyL * 0.32]) {
        const wh = makeMesh(wGeo, wheelMat);
        wh.position.set(wx, 0.36, wz);
        vehA.add(wh);
      }
    }
    vehA.position.set(0, 0, -0.4);
    vehA.rotation.y = isBus ? 0.12 : 0.08;
    debrisGroup.add(vehA);

    const vehB = new THREE.Group();
    if (!isBus) {
      const bodyB = makeMesh(new THREE.BoxGeometry(1.4, 1.35, 2.4), carMatB, {
        hull: 0.03,
        edges: true,
      });
      bodyB.position.y = 0.85;
      vehB.add(bodyB);
      vehB.position.set(-1.6, 0, -1.9);
      vehB.rotation.y = -0.55;
      debrisGroup.add(vehB);
    }

    // Tire-scuff dust puff pool emitted behind sliding car wheels
    const dustMat = new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const dustPuffs = [];
    for (let d = 0; d < 10; d++) {
      const dp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 5), dustMat);
      dp.visible = false;
      root.add(dp);
      dustPuffs.push(dp);
    }

    // Scattered cones / bumper fragments
    const cones = [];
    const coneMat = mats.makeToon({ color: 0xff6e24 });
    for (let c = 0; c < 4; c++) {
      const cone = makeMesh(new THREE.ConeGeometry(0.24, 0.65, 8), coneMat, { edges: true });
      cone.position.set(-2.1 + c * 1.4, 0.32, 1.6);
      debrisGroup.add(cone);
      cones.push(cone);
    }

    // Stranded driver NPC beside wreckage
    const driver = new THREE.Group();
    const drvShirt = mats.makeToon({ color: 0xf4f7fb });
    const drvPants = mats.makeToon({ color: 0x263b5e });
    const drvSkin = mats.makeToon({ color: 0xc98a63 });
    const dTorso = makeMesh(new THREE.CylinderGeometry(0.18, 0.15, 0.55, 8), drvShirt, {
      hull: 0.015,
    });
    dTorso.position.y = 1.1;
    driver.add(dTorso);
    const dLegs = makeMesh(new THREE.CylinderGeometry(0.15, 0.14, 0.82, 8), drvPants, {
      hull: 0.015,
    });
    dLegs.position.y = 0.41;
    driver.add(dLegs);
    const dHead = makeMesh(new THREE.SphereGeometry(0.14, 10, 8), drvSkin, { hull: 0.015 });
    dHead.position.y = 1.54;
    driver.add(dHead);
    driver.position.set(2.5, 0, 1.2);
    root.add(driver);

    const rearPushDist = bodyL * 0.5 + 0.46;
    state.getDynamicWorkAnchor = (progress = 0) => {
      const cx = THREE.MathUtils.lerp(0, isBus ? 2.6 : 1.8, progress);
      const cz = THREE.MathUtils.lerp(-0.4, -3.6, progress);
      return { dx: cx, dz: cz + rearPushDist, yaw: 0 };
    };

    state.updateVisuals = (progress, elapsed, repairing) => {
      vehA.position.z = THREE.MathUtils.lerp(-0.4, -3.6, progress);
      vehA.position.x = THREE.MathUtils.lerp(0, isBus ? 2.6 : 1.8, progress);
      if (!isBus) {
        vehB.position.x = THREE.MathUtils.lerp(-1.6, -4.4, progress);
        vehB.position.z = THREE.MathUtils.lerp(-1.9, -3.6, progress);
      }
      for (let i = 0; i < dustPuffs.length; i++) {
        dustPuffs[i].visible = Boolean(repairing && progress > 0.03 && progress < 0.98);
        if (dustPuffs[i].visible) {
          const t = (elapsed * 2.2 + i / dustPuffs.length) % 1;
          const side = i % 2 === 0 ? -bodyW * 0.45 : bodyW * 0.45;
          dustPuffs[i].position.set(
            vehA.position.x + side + Math.sin(i + elapsed) * 0.2,
            0.16 + t * 0.45,
            vehA.position.z + bodyL * 0.35 + t * 1.15
          );
          dustPuffs[i].scale.setScalar(0.55 + t * 1.35);
        }
      }
      for (let i = 0; i < cones.length; i++) {
        cones[i].position.y = THREE.MathUtils.lerp(0.32, -0.5, progress);
        cones[i].visible = progress < 0.92;
      }
      if (state.solved) {
        driver.position.y = Math.abs(Math.sin(elapsed * 6)) * 0.12;
      }
    };
  } else if (spec.type === 'ambulance' || spec.type === 'hospital_escort') {
    const amb = new THREE.Group();
    const whiteBody = mats.makeToon({ color: 0xf7fbff });
    const redStripe = mats.makeToon({ color: 0xe82c3a });
    const cabGlass = mats.makeToon({ color: 0x20354a });

    const box = makeMesh(new THREE.BoxGeometry(4.6, 1.85, 2.25), whiteBody, {
      hull: 0.03,
      edges: true,
    });
    box.position.y = 1.25;
    amb.add(box);

    const stripe = makeMesh(new THREE.BoxGeometry(4.64, 0.34, 2.29), redStripe);
    stripe.position.y = 1.05;
    amb.add(stripe);

    const windshield = makeMesh(new THREE.BoxGeometry(0.15, 0.65, 1.85), cabGlass);
    windshield.position.set(2.3, 1.55, 0);
    amb.add(windshield);

    const redBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xff2233,
      emissive: new THREE.Color('#ff1122'),
      emissiveIntensity: 2.0,
    });
    const blueBeaconMat = new THREE.MeshStandardMaterial({
      color: 0x2288ff,
      emissive: new THREE.Color('#00a6ff'),
      emissiveIntensity: 2.0,
    });
    const bL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.24, 0.55), redBeaconMat);
    bL.position.set(1.6, 2.28, -0.45);
    const bR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.24, 0.55), blueBeaconMat);
    bR.position.set(1.6, 2.28, 0.45);
    amb.add(bL, bR);

    amb.position.set(-2.2, 0, -1.35);
    root.add(amb);

    // Fallen concrete jersey blocks pinning the ambulance lane
    const blocks = [];
    for (let b = 0; b < 2; b++) {
      const blk = makeMesh(new THREE.BoxGeometry(1.1, 0.9, 2.3), mats.greyStone, {
        hull: 0.025,
        edges: true,
      });
      blk.position.set(1.8 + b * 0.9, 0.45, -1.35 + (b === 0 ? -0.35 : 0.45));
      blk.rotation.y = b === 0 ? 0.3 : -0.45;
      root.add(blk);
      blocks.push(blk);
    }

    state.getDynamicWorkAnchor = (progress = 0) => ({
      dx: THREE.MathUtils.lerp(1.8, 3.0, progress),
      dz: THREE.MathUtils.lerp(-1.7, -4.8, progress) + 1.48,
      yaw: 0,
    });

    state.updateVisuals = (progress, elapsed) => {
      const flash = Math.sin(elapsed * 14) > 0;
      redBeaconMat.emissiveIntensity = flash ? 2.6 : 0.3;
      blueBeaconMat.emissiveIntensity = flash ? 0.3 : 2.6;

      blocks[0].position.z = THREE.MathUtils.lerp(-1.7, -4.8, progress);
      blocks[1].position.z = THREE.MathUtils.lerp(-0.9, 3.6, progress);
      blocks[0].position.x = THREE.MathUtils.lerp(1.8, 3.0, progress);
      blocks[1].position.x = THREE.MathUtils.lerp(2.7, 3.8, progress);

      if (state.solved) {
        amb.position.x = -2.2 + ((elapsed * 5.5) % 28);
      } else {
        amb.position.x = THREE.MathUtils.lerp(-2.2, 1.5, progress);
      }
    };
  } else if (spec.type === 'drain' || spec.type === 'spill_containment') {
    const isSpill = spec.type === 'spill_containment';
    // Flooded storm-drain grate or chemical runoff puddle + containment booms / pump wheel
    const floodMat = mats.drainWater.clone();
    if (isSpill) {
      floodMat.color.setHex(0xb8c426);
    }
    const floodMesh = makeMesh(new THREE.CylinderGeometry(4.6, 4.8, 0.28, 24), floodMat, {
      castShadow: false,
    });
    floodMesh.position.y = 0.14;
    root.add(floodMesh);

    const grateFrame = makeMesh(new THREE.BoxGeometry(2.0, 0.25, 2.0), mats.darkConcrete, {
      edges: true,
    });
    grateFrame.position.y = 0.15;
    root.add(grateFrame);

    // Tangled branches or leaking chemical drums + absorbent boom barriers
    const branchGroup = new THREE.Group();
    const woodMat = mats.makeToon({ color: isSpill ? 0xd93829 : 0x5c3c24 });
    const leafMat = mats.makeToon({ color: isSpill ? 0xf2d024 : 0x3b6e35 });
    for (let b = 0; b < 6; b++) {
      const stick = makeMesh(
        new THREE.CylinderGeometry(isSpill ? 0.18 : 0.06, isSpill ? 0.18 : 0.09, isSpill ? 1.0 : 1.6, 8),
        woodMat,
        { hull: 0.01 }
      );
      if (!isSpill) stick.rotation.set(Math.PI * 0.45, b * 0.55, 0.3);
      stick.position.set((b - 2.5) * 0.28, isSpill ? 0.52 : 0.34, (b % 2) * 0.35);
      branchGroup.add(stick);
    }
    const clogBlob = makeMesh(new THREE.IcosahedronGeometry(0.55, 1), leafMat, { hull: 0.02 });
    clogBlob.scale.set(1.4, 0.55, 1.1);
    clogBlob.position.y = 0.38;
    branchGroup.add(clogBlob);
    root.add(branchGroup);

    // Manual pump wheel pedestal beside grate
    const ped = makeMesh(new THREE.BoxGeometry(0.45, 1.05, 0.45), mats.concrete, { edges: true });
    ped.position.set(-0.85, 0.52, 0.4);
    root.add(ped);

    const pumpWheel = makeMesh(new THREE.TorusGeometry(0.32, 0.045, 8, 16), mats.yellowBus, {
      edges: true,
    });
    const pwSpokeA = makeMesh(new THREE.BoxGeometry(0.6, 0.04, 0.04), mats.trussSteel);
    const pwSpokeB = makeMesh(new THREE.BoxGeometry(0.04, 0.6, 0.04), mats.trussSteel);
    pumpWheel.add(pwSpokeA, pwSpokeB);
    pumpWheel.position.set(-1.12, 0.88, 0.4);
    pumpWheel.rotation.y = Math.PI * 0.5;
    root.add(pumpWheel);

    // Tossed debris chunks landing onto curb during unclog phase (0..0.52)
    const tossChunks = [];
    for (let tc = 0; tc < 4; tc++) {
      const ch = makeMesh(new THREE.BoxGeometry(0.28, 0.14, 0.46), woodMat, { hull: 0.01 });
      ch.visible = false;
      root.add(ch);
      tossChunks.push(ch);
    }

    state.getDynamicWorkAnchor = (progress = 0) => {
      if (progress < 0.52) {
        return { dx: 0, dz: 0.92, yaw: 0 };
      }
      const moveT = THREE.MathUtils.clamp((progress - 0.52) / 0.12, 0, 1);
      const wheelAngle = THREE.MathUtils.clamp((progress - 0.52) / 0.48, 0, 1) * Math.PI * 8;
      return {
        dx: THREE.MathUtils.lerp(0, -1.62, moveT),
        dz: THREE.MathUtils.lerp(0.92, 0.4, moveT),
        yaw: THREE.MathUtils.lerp(0, -Math.PI * 0.5, moveT),
        wheelAngle,
      };
    };

    state.updateVisuals = (progress) => {
      // First half clears & tosses branches onto curb; second half cranks wheel & drains floodwater
      const debrisFade = THREE.MathUtils.clamp(1 - progress / 0.52, 0, 1);
      branchGroup.scale.setScalar(Math.max(0.01, debrisFade));
      branchGroup.visible = debrisFade > 0.02;

      for (let tc = 0; tc < tossChunks.length; tc++) {
        const slot = (progress - tc * 0.11) / 0.18;
        if (slot > 0 && progress < 0.7) {
          const arcT = Math.min(1, slot);
          tossChunks[tc].visible = true;
          tossChunks[tc].position.set(
            THREE.MathUtils.lerp(0, 1.8 + tc * 0.35, arcT),
            0.3 + Math.sin(arcT * Math.PI) * 1.05,
            THREE.MathUtils.lerp(0.1, 1.3 + (tc % 2) * 0.4, arcT)
          );
          tossChunks[tc].rotation.set(arcT * 3, tc + arcT * 2, arcT * 4);
        } else {
          tossChunks[tc].visible = progress >= 0.7;
          if (tossChunks[tc].visible) {
            tossChunks[tc].position.set(1.8 + tc * 0.35, 0.12, 1.3 + (tc % 2) * 0.4);
          }
        }
      }

      if (progress > 0.52) {
        const drainT = (progress - 0.52) / 0.48;
        pumpWheel.rotation.z = drainT * Math.PI * 8;
        const wScale = Math.max(0.05, 1 - drainT * 0.95);
        floodMesh.scale.set(wScale, Math.max(0.1, 1 - drainT), wScale);
        floodMesh.position.y = 0.14 * (1 - drainT);
        floodMesh.visible = drainT < 0.96;
      }
    };
  } else if (spec.type === 'cabinet' || spec.type === 'signal' || spec.type === 'grid_sync') {
    const isSignal = spec.type === 'signal' || spec.type === 'grid_sync';
    const cabMat = mats.makeToon({
      color: spec.type === 'grid_sync' ? 0x168a9c : isSignal ? 0x3b4859 : 0x0068b5,
    });
    const cab = makeMesh(new THREE.BoxGeometry(1.15, 1.85, 0.72), cabMat, {
      hull: 0.025,
      edges: true,
    });
    cab.position.y = 0.925;
    root.add(cab);

    // Interior wiring panel + status LED
    const wireMatA = mats.makeToon({ color: 0xff6b3d });
    const wireMatB = mats.makeToon({ color: 0x00d9ff });
    for (let w = -1; w <= 1; w++) {
      const wire = makeMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 6), w % 2 === 0 ? wireMatA : wireMatB, {
        castShadow: false,
      });
      wire.position.set(w * 0.22, 1.08, 0.35);
      root.add(wire);
    }

    const led = makeMesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), statusMat, {
      castShadow: false,
    });
    led.position.set(0, 1.68, 0.37);
    root.add(led);

    // Hinged door
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.55, 0.92, 0.38);
    const door = makeMesh(new THREE.BoxGeometry(1.1, 1.68, 0.08), mats.concrete, { edges: true });
    door.position.x = 0.55;
    doorPivot.add(door);
    root.add(doorPivot);

    // Traffic signal mast + red/green signal head for mission 6
    let redLampMat = null;
    let greenLampMat = null;
    if (isSignal) {
      const pole = makeMesh(new THREE.CylinderGeometry(0.14, 0.18, 5.8, 8), mats.darkConcrete, {
        edges: true,
      });
      pole.position.set(1.2, 2.9, -0.3);
      root.add(pole);
      const arm = makeMesh(new THREE.BoxGeometry(2.6, 0.18, 0.18), mats.darkConcrete);
      arm.position.set(0.1, 5.6, -0.3);
      root.add(arm);
      const box = makeMesh(new THREE.BoxGeometry(0.45, 1.1, 0.42), mats.darkConcrete, {
        edges: true,
      });
      box.position.set(-0.8, 5.1, -0.3);
      root.add(box);

      redLampMat = new THREE.MeshStandardMaterial({
        color: 0xff2b2b,
        emissive: new THREE.Color('#ff1c1c'),
        emissiveIntensity: 2.2,
      });
      greenLampMat = new THREE.MeshStandardMaterial({
        color: 0x1aff80,
        emissive: new THREE.Color('#12e873'),
        emissiveIntensity: 0.15,
      });
      const rBulb = makeMesh(new THREE.SphereGeometry(0.14, 8, 6), redLampMat, { castShadow: false });
      rBulb.position.set(-0.8, 5.38, -0.08);
      root.add(rBulb);
      const gBulb = makeMesh(new THREE.SphereGeometry(0.14, 8, 6), greenLampMat, { castShadow: false });
      gBulb.position.set(-0.8, 4.82, -0.08);
      root.add(gBulb);
    }

    // Electrical spark pool
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd24d });
    const sparks = [];
    for (let s = 0; s < 10; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), sparkMat);
      sp.position.set(0, 1.1, 0.45);
      root.add(sp);
      sparks.push(sp);
    }

    state.getDynamicWorkAnchor = () => ({ dx: 0, dz: 0.88, yaw: 0 });

    state.updateVisuals = (progress, elapsed, repairing) => {
      const doorAngle = repairing ? -Math.PI * 0.58 : progress >= 1 ? 0 : -0.35;
      doorPivot.rotation.y = THREE.MathUtils.lerp(doorPivot.rotation.y, doorAngle, 0.18);

      const showSparks = !state.solved && (repairing || Math.sin(elapsed * 7) > 0.25);
      for (let i = 0; i < sparks.length; i++) {
        sparks[i].visible = showSparks;
        if (showSparks) {
          const ang = elapsed * 14 + i * 1.2;
          sparks[i].position.set(
            Math.cos(ang) * (0.18 + (i % 3) * 0.12),
            1.05 + Math.sin(ang * 1.4) * 0.28,
            0.44 + Math.abs(Math.sin(ang)) * 0.22
          );
        }
      }

      if (repairing && !state.solved) {
        const flicker = Math.sin(elapsed * 18) > 0;
        statusMat.color.setHex(flicker ? 0xffd147 : 0xff3b3b);
        statusMat.emissive.setHex(flicker ? 0xffaa00 : 0xff2424);
      }

      if (isSignal && state.solved) {
        redLampMat.emissiveIntensity = 0.15;
        greenLampMat.emissiveIntensity = 2.4;
      } else if (isSignal) {
        redLampMat.emissiveIntensity = 2.2;
        greenLampMat.emissiveIntensity = 0.15;
      }
    };
  } else if (spec.type === 'fire' || spec.type === 'highrise_fire') {
    const isHighrise = spec.type === 'highrise_fire';
    // Substation Transformer Unit or High-Rise Exterior Evac Stairway + Blaze
    const body = makeMesh(new THREE.BoxGeometry(2.8, isHighrise ? 3.2 : 2.2, 1.8), mats.greyStone, {
      hull: 0.03,
      edges: true,
    });
    body.position.y = isHighrise ? 1.6 : 1.1;
    root.add(body);

    if (isHighrise) {
      const stairFrame = makeMesh(new THREE.BoxGeometry(2.6, 4.2, 1.4), mats.trussSteel, {
        edges: true,
      });
      stairFrame.position.set(-4.8, 2.1, -3.5);
      root.add(stairFrame);
    }

    for (const fx of [-0.9, 0, 0.9]) {
      const bush = makeMesh(new THREE.CylinderGeometry(0.14, 0.18, 0.65, 8), mats.creamWall);
      bush.position.set(fx, 2.5, 0);
      root.add(bush);
    }

    const led = makeMesh(new THREE.BoxGeometry(0.4, 0.22, 0.12), statusMat, { castShadow: false });
    led.position.set(0, 1.7, 0.94);
    root.add(led);

    const flameMatA = new THREE.MeshBasicMaterial({ color: 0xff621a });
    const flameMatB = new THREE.MeshBasicMaterial({ color: 0xffd13b });
    const flames = [];
    for (let f = 0; f < 7; f++) {
      const fl = new THREE.Mesh(
        new THREE.ConeGeometry(0.35 + (f % 2) * 0.16, 1.25 + (f % 3) * 0.35, 6),
        f % 2 === 0 ? flameMatA : flameMatB
      );
      fl.position.set((f - 3) * 0.34, 2.45, (f % 2 - 0.5) * 0.45);
      root.add(fl);
      flames.push(fl);
    }

    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0x3b4252,
      transparent: true,
      opacity: 0.58,
    });
    const smoke = [];
    for (let s = 0; s < 6; s++) {
      const sm = new THREE.Mesh(new THREE.SphereGeometry(0.45, 7, 6), smokeMat);
      root.add(sm);
      smoke.push(sm);
    }

    // CO2 White Mist spray particle pool
    const mistMat = new THREE.MeshBasicMaterial({
      color: 0xf4fbff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const mist = [];
    for (let m = 0; m < 16; m++) {
      const mp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), mistMat);
      mp.visible = false;
      root.add(mp);
      mist.push(mp);
    }

    state.getDynamicWorkAnchor = () => ({ dx: 0, dz: 2.35, yaw: 0 });

    state.updateVisuals = (progress, elapsed, repairing, nozzleLocalPos) => {
      const fireAmt = state.solved ? 0 : Math.max(0, 1 - progress * 1.1);
      for (let i = 0; i < flames.length; i++) {
        flames[i].visible = fireAmt > 0.04;
        const sc = fireAmt * (0.8 + Math.sin(elapsed * 16 + i) * 0.25);
        flames[i].scale.set(sc, Math.max(0.05, sc * 1.2), sc);
      }
      for (let i = 0; i < smoke.length; i++) {
        smoke[i].visible = fireAmt > 0.05;
        const t = (elapsed * 0.7 + i / smoke.length) % 1;
        smoke[i].position.set(Math.sin(elapsed + i) * 0.45, 2.6 + t * 3.4, Math.cos(i) * 0.3);
        smoke[i].scale.setScalar(fireAmt * (0.5 + t * 1.1));
      }
      for (let i = 0; i < mist.length; i++) {
        mist[i].visible = repairing && nozzleLocalPos !== null;
        if (mist[i].visible) {
          const t = (elapsed * 2.8 + i / mist.length) % 1;
          mist[i].position.set(
            THREE.MathUtils.lerp(nozzleLocalPos.x, (i % 5 - 2) * 0.36, t),
            THREE.MathUtils.lerp(nozzleLocalPos.y, 1.7 + Math.sin(i) * 0.35, t),
            THREE.MathUtils.lerp(nozzleLocalPos.z, 0.3, t)
          );
          mist[i].scale.setScalar(0.5 + t * 2.3);
        }
      }
    };
  } else if (spec.type === 'banyan') {
    // Fallen Banyan trunk & branches + leaning utility pole with live cable
    const woodMat = mats.makeToon({ color: 0x61432d });
    const leafMat = mats.makeToon({ color: 0x2e8544 });

    const fallenGroup = new THREE.Group();
    const trunk = makeMesh(new THREE.CylinderGeometry(0.42, 0.56, 6.2, 8), woodMat, { hull: 0.03 });
    trunk.rotation.z = Math.PI * 0.48;
    trunk.position.set(0.4, 0.5, 0);
    fallenGroup.add(trunk);

    for (let l = 0; l < 5; l++) {
      const bush = makeMesh(new THREE.IcosahedronGeometry(0.95, 1), leafMat, { hull: 0.03 });
      bush.position.set(-1.6 + l * 0.95, 0.85 + (l % 2) * 0.3, (l % 2 - 0.5) * 0.7);
      fallenGroup.add(bush);
    }
    root.add(fallenGroup);

    const pole = makeMesh(new THREE.CylinderGeometry(0.14, 0.2, 5.5, 8), mats.darkConcrete, {
      edges: true,
    });
    pole.position.set(3.2, 2.75, -1.6);
    root.add(pole);

    const cableMat = mats.makeToon({ color: 0x161a24 });
    const cable = makeMesh(new THREE.CylinderGeometry(0.04, 0.04, 4.2, 6), cableMat);
    cable.position.set(1.6, 2.2, -0.8);
    cable.rotation.z = 0.85;
    root.add(cable);

    const sparkMat = new THREE.MeshBasicMaterial({ color: 0x5ce6ff });
    const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), sparkMat);
    spark.position.set(0.1, 0.55, 0.1);
    root.add(spark);

    // Sawdust / wood-chip spray particles during trunk cutting
    const chipMat = mats.makeToon({ color: 0xe6b56c });
    const chips = [];
    for (let c = 0; c < 10; c++) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.14), chipMat);
      ch.visible = false;
      root.add(ch);
      chips.push(ch);
    }

    state.getDynamicWorkAnchor = (progress = 0) => {
      const clearT = THREE.MathUtils.clamp(progress / 0.75, 0, 1);
      return {
        dx: -0.25 + clearT * 1.8,
        dz: 0.84 - clearT * 1.2,
        yaw: 0,
      };
    };

    state.updateVisuals = (progress, elapsed, repairing) => {
      const clearT = THREE.MathUtils.clamp(progress / 0.75, 0, 1);
      fallenGroup.position.x = THREE.MathUtils.lerp(0, 5.2, clearT);
      fallenGroup.position.z = THREE.MathUtils.lerp(0, -4.4, clearT);
      fallenGroup.scale.setScalar(1 - clearT * 0.35);

      const hookT = THREE.MathUtils.clamp((progress - 0.6) / 0.4, 0, 1);
      cable.position.y = THREE.MathUtils.lerp(2.2, 4.5, hookT);
      cable.rotation.z = THREE.MathUtils.lerp(0.85, 1.52, hookT);

      for (let i = 0; i < chips.length; i++) {
        const showChip = Boolean(repairing && progress < 0.72);
        chips[i].visible = showChip;
        if (showChip) {
          const t = (elapsed * 3.1 + i / chips.length) % 1;
          chips[i].position.set(
            fallenGroup.position.x - 0.25 + (i % 3 - 1) * 0.28 + t * 0.6,
            0.55 + Math.sin(t * Math.PI) * 0.75,
            fallenGroup.position.z + 0.2 + t * 0.9
          );
          chips[i].rotation.set(elapsed * 8 + i, elapsed * 6, i);
        }
      }

      spark.visible = !state.solved && hookT < 0.95 && Math.sin(elapsed * 20) > 0;
      spark.rotation.y = elapsed * 8;
    };
  } else if (spec.type === 'sluice') {
    // Concrete spillway frame + sliding steel floodgate + manual crank wheel + surge water
    const floodMat = mats.drainWater.clone();
    const surgeWater = makeMesh(new THREE.BoxGeometry(6.5, 0.42, 6.2), floodMat, {
      castShadow: false,
    });
    surgeWater.position.set(0, 0.21, 0.6);
    root.add(surgeWater);

    for (const sx of [-1.7, 1.7]) {
      const pillar = makeMesh(new THREE.BoxGeometry(0.65, 3.6, 0.75), mats.concrete, {
        edges: true,
      });
      pillar.position.set(sx, 1.8, -0.4);
      root.add(pillar);
    }
    const header = makeMesh(new THREE.BoxGeometry(4.2, 0.55, 0.85), mats.darkConcrete, {
      edges: true,
    });
    header.position.set(0, 3.65, -0.4);
    root.add(header);

    const gateSlab = makeMesh(new THREE.BoxGeometry(2.9, 2.2, 0.28), mats.intelBlue, {
      hull: 0.02,
      edges: true,
    });
    gateSlab.position.set(0, 2.4, -0.4);
    root.add(gateSlab);

    const crankWheel = makeMesh(new THREE.TorusGeometry(0.42, 0.055, 8, 18), mats.yellowBus, {
      edges: true,
    });
    const cwSpokeA = makeMesh(new THREE.BoxGeometry(0.8, 0.05, 0.05), mats.trussSteel);
    const cwSpokeB = makeMesh(new THREE.BoxGeometry(0.05, 0.8, 0.05), mats.trussSteel);
    crankWheel.add(cwSpokeA, cwSpokeB);
    crankWheel.position.set(0, 1.35, 0.32);
    root.add(crankWheel);

    const led = makeMesh(new THREE.BoxGeometry(0.32, 0.16, 0.12), statusMat, { castShadow: false });
    led.position.set(0, 3.65, 0.08);
    root.add(led);

    state.getDynamicWorkAnchor = (progress = 0) => ({
      dx: 0,
      dz: 0.86,
      yaw: 0,
      wheelAngle: progress * Math.PI * 10,
    });

    state.updateVisuals = (progress) => {
      crankWheel.rotation.z = progress * Math.PI * 10;
      gateSlab.position.y = THREE.MathUtils.lerp(2.4, 1.1, progress);
      const wScale = Math.max(0.08, 1 - progress * 0.92);
      surgeWater.scale.set(1, wScale, wScale);
      surgeWater.position.y = 0.21 * wScale;
      surgeWater.visible = progress < 0.96;
    };
  }

  // Hinged stage-2 electrical cabinet prop for multi-stage missions so stage 2 has direct physical hand contact
  if (spec.stage2) {
    const s2x = spec.stage2.x - spec.x;
    const s2z = spec.stage2.z - spec.z;
    const s2CabGroup = new THREE.Group();
    s2CabGroup.position.set(s2x, 0, s2z);
    const s2Body = makeMesh(new THREE.BoxGeometry(1.15, 1.85, 0.72), mats.cmritTeal, {
      hull: 0.025,
      edges: true,
    });
    s2Body.position.y = 0.925;
    s2CabGroup.add(s2Body);
    const s2DoorPivot = new THREE.Group();
    s2DoorPivot.position.set(-0.55, 0.92, 0.38);
    const s2Door = makeMesh(new THREE.BoxGeometry(1.1, 1.68, 0.08), mats.concrete, { edges: true });
    s2Door.position.x = 0.55;
    s2DoorPivot.add(s2Door);
    s2CabGroup.add(s2DoorPivot);
    const s2Led = makeMesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), statusMat, { castShadow: false });
    s2Led.position.set(0, 1.68, 0.37);
    s2CabGroup.add(s2Led);
    const s2SparkMat = new THREE.MeshBasicMaterial({ color: 0xffd24d });
    const s2Sparks = [];
    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), s2SparkMat);
      sp.position.set(0, 1.1, 0.45);
      s2CabGroup.add(sp);
      s2Sparks.push(sp);
    }
    root.add(s2CabGroup);

    const origDynamic = state.getDynamicWorkAnchor;
    state.getDynamicWorkAnchor = (progress = 0, stage = 1) => {
      if (stage === 2) return { dx: 0, dz: 0.88, yaw: 0 };
      return origDynamic ? origDynamic(progress, stage) : { dx: 0, dz: 0.88, yaw: 0 };
    };
    const origUpdate = state.updateVisuals;
    state.updateVisuals = (progress, elapsed, repairing, nozzleLocalPos, stage = 1) => {
      if (origUpdate) origUpdate(stage === 2 ? 1 : progress, elapsed, stage === 2 ? false : repairing, nozzleLocalPos);
      const isStage2Repair = Boolean(repairing && stage === 2);
      const dAng = isStage2Repair ? -Math.PI * 0.58 : state.solved ? 0 : -0.35;
      s2DoorPivot.rotation.y = THREE.MathUtils.lerp(s2DoorPivot.rotation.y, dAng, 0.18);
      for (let i = 0; i < s2Sparks.length; i++) {
        s2Sparks[i].visible = !state.solved && (isStage2Repair || Math.sin(elapsed * 7 + i) > 0.35);
        if (s2Sparks[i].visible) {
          const ang = elapsed * 14 + i * 1.4;
          s2Sparks[i].position.set(Math.cos(ang) * 0.22, 1.08 + Math.sin(ang * 1.5) * 0.25, 0.44);
        }
      }
    };
  }

  state.onSolved = () => {
    state.solved = true;
    statusMat.color.setHex(0x1aff80);
    statusMat.emissive.setHex(0x12e873);
    ringMat.color.setHex(0x1aff80);
    ringMat.opacity = 0.32;
  };

  return state;
}

function loadCampaignProgress() {
  const defaultState = {
    unlockedLevel: 1,
    levels: {},
  };
  for (const lvl of LEVEL_CATALOG) {
    defaultState.levels[lvl.level] = {
      completed: false,
      stars: 0,
      bestTimeUsedSec: null,
      bestStabilityPct: 0,
    };
  }
  try {
    const raw = window.localStorage?.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaultState;
    const unlockedLevel = Math.max(
      1,
      Math.min(LEVEL_CATALOG.length, Number.parseInt(parsed.unlockedLevel, 10) || 1)
    );
    const levels = { ...defaultState.levels };
    if (parsed.levels && typeof parsed.levels === 'object') {
      for (const lvl of LEVEL_CATALOG) {
        const saved = parsed.levels[lvl.level] || parsed.levels[String(lvl.level)];
        if (saved && typeof saved === 'object') {
          levels[lvl.level] = {
            completed: Boolean(saved.completed),
            stars: Math.max(0, Math.min(3, Number.parseInt(saved.stars, 10) || 0)),
            bestTimeUsedSec:
              typeof saved.bestTimeUsedSec === 'number' ? saved.bestTimeUsedSec : null,
            bestStabilityPct: Math.max(
              0,
              Math.min(100, Number.parseInt(saved.bestStabilityPct, 10) || 0)
            ),
          };
        }
      }
    }
    return { unlockedLevel, levels };
  } catch {
    return defaultState;
  }
}

function saveCampaignProgress(progress) {
  try {
    window.localStorage?.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

/**
 * Orchestrates the 8-Level Bengaluru Campaign, locked route progression, & squad recruitment.
 */
export function createMissionManager(
  scene,
  mats,
  { snapSurfaceY, radar, npcManager, hero, onProgressChange, onMissionActivate }
) {
  const missionGroup = new THREE.Group();
  missionGroup.name = 'BengaluruMissions';
  scene.add(missionGroup);

  const campaignProgress = loadCampaignProgress();
  let activeLevel = 1;
  let levelLocked = true;
  let levelTimerExpired = false;

  const instances = MISSION_CATALOG.map((spec) => {
    const asm = buildMissionAssembly(spec, mats);
    const groundY = snapSurfaceY(spec.x, 12, spec.z, 14);
    asm.root.position.set(spec.x, groundY, spec.z);
    missionGroup.add(asm.root);

    // Register compact physical obstacle collider for mission prop/wreckage
    if (
      spec.type === 'pileup' ||
      spec.type === 'bus_clear' ||
      spec.type === 'ambulance' ||
      spec.type === 'hospital_escort' ||
      spec.type === 'police_pileup'
    ) {
      asm.collider = {
        type: 'obb',
        tag: `mission_${spec.id}`,
        active: true,
        cx: spec.x,
        cz: spec.z - 0.6,
        halfW: spec.type === 'bus_clear' ? 3.8 : 2.1,
        halfL: 1.3,
        ux: 1,
        uz: 0,
        vx: 0,
        vz: 1,
        minY: groundY,
        maxY: groundY + 2.4,
      };
    } else if (
      spec.type === 'cabinet' ||
      spec.type === 'signal' ||
      spec.type === 'sluice' ||
      spec.type === 'grid_sync'
    ) {
      asm.collider = {
        type: 'aabb',
        tag: `mission_${spec.id}`,
        active: true,
        minX: spec.x - 0.85,
        maxX: spec.x + 0.85,
        minY: groundY,
        maxY: groundY + 2.4,
        minZ: spec.z - 0.55,
        maxZ: spec.z + 0.55,
      };
    } else if (
      spec.type === 'fire' ||
      spec.type === 'highrise_fire' ||
      spec.type === 'banyan' ||
      spec.type === 'spill_containment'
    ) {
      asm.collider = {
        type: 'circle',
        tag: `mission_${spec.id}`,
        active: true,
        cx: spec.x,
        cz: spec.z,
        radius: spec.type === 'fire' || spec.type === 'highrise_fire' ? 1.55 : 1.3,
        minY: groundY,
        maxY: groundY + 2.6,
      };
    }
    return asm;
  });

  let activeIndex = 0;
  let missionsSolved = 0;
  let bonusStability = 0;
  let commutersRescued = 0;
  let gridlockHoursSaved = 0;
  let floodwaterDrainedKL = 0;
  const completedIds = new Set();
  const recruitedSquad = new Set();
  let timeRemaining = LEVEL_CATALOG[0].timeLimitSec;
  let lowTimeWarned = false;
  let expiredWarned = false;

  let repairState = {
    active: false,
    missionIdx: -1,
    approachTimer: 0,
    approachDur: 0.35,
    approachStartPos: new THREE.Vector3(),
    approachStartYaw: 0,
    timer: 0,
    duration: 4.2,
    workPos: new THREE.Vector3(),
    workYaw: 0,
  };

  const tmpNozzleWorld = new THREE.Vector3();
  const tmpCamPos = new THREE.Vector3();
  const tmpCamLook = new THREE.Vector3();

  function getLevelSpec(levelNum = activeLevel) {
    return LEVEL_CATALOG.find((l) => l.level === levelNum) || LEVEL_CATALOG[0];
  }

  function getLevelMissionIndices(levelNum = activeLevel) {
    const out = [];
    for (let i = 0; i < instances.length; i++) {
      if (instances[i].spec.level === levelNum) out.push(i);
    }
    return out;
  }

  function getLevelSolvedCount(levelNum = activeLevel) {
    const idxs = getLevelMissionIndices(levelNum);
    let count = 0;
    for (const idx of idxs) {
      if (instances[idx].solved) count++;
    }
    return { solved: count, total: idxs.length };
  }

  function getActiveStageTarget(inst) {
    if (!inst) return null;
    if (inst.stage === 2 && inst.spec.stage2) {
      return inst.spec.stage2;
    }
    return inst.spec;
  }

  function computeStabilityPct() {
    const lvlCount = getLevelSolvedCount(activeLevel);
    const lvlRatio = lvlCount.total > 0 ? lvlCount.solved / lvlCount.total : 0;
    const completedLvls = Object.values(campaignProgress.levels).filter((l) => l.completed).length;
    return Math.min(
      100,
      Math.round(25 + lvlRatio * 45 + (completedLvls / LEVEL_CATALOG.length) * 20 + bonusStability)
    );
  }

  function computeResilienceGrade(stabPct) {
    if (stabPct >= 95 && missionsSolved >= 6) return 'S+';
    if (stabPct >= 90) return 'S';
    if (stabPct >= 82) return 'A+';
    if (stabPct >= 72) return 'A';
    if (stabPct >= 60) return 'B+';
    if (stabPct >= 48) return 'B';
    if (stabPct >= 34) return 'C';
    return 'D';
  }

  function getImpactMetrics() {
    const stabilityPct = computeStabilityPct();
    const hoursRounded = Math.round(gridlockHoursSaved);
    return {
      commutersRescued,
      gridlockHoursSaved: hoursRounded,
      floodwaterDrainedKL: Math.round(floodwaterDrainedKL),
      co2SavedKg: Math.round(hoursRounded * 2.6),
      resilienceGrade: computeResilienceGrade(stabilityPct),
    };
  }

  function getCampaignState() {
    let totalStars = 0;
    let completedCount = 0;
    const levels = LEVEL_CATALOG.map((lvl) => {
      const saved = campaignProgress.levels[lvl.level] || {
        completed: false,
        stars: 0,
        bestTimeUsedSec: null,
        bestStabilityPct: 0,
      };
      if (saved.completed) completedCount++;
      totalStars += saved.stars || 0;
      const unlocked = lvl.level <= campaignProgress.unlockedLevel;
      return {
        ...lvl,
        unlocked,
        active: lvl.level === activeLevel,
        completed: saved.completed,
        stars: saved.stars,
        bestTimeUsedSec: saved.bestTimeUsedSec,
        bestStabilityPct: saved.bestStabilityPct,
      };
    });
    return {
      activeLevel,
      unlockedLevel: campaignProgress.unlockedLevel,
      totalStars,
      maxStars: LEVEL_CATALOG.length * 3,
      completedCount,
      totalLevels: LEVEL_CATALOG.length,
      levels,
    };
  }

  function syncSquadAndRadar() {
    const active = instances[activeIndex];
    const tgt = getActiveStageTarget(active);
    const assistPos =
      active && active.spec.squadAssist && recruitedSquad.size > 0 && tgt
        ? { x: tgt.x, z: tgt.z }
        : null;
    npcManager.setRecruitedSquad(Array.from(recruitedSquad), assistPos);
    syncRadarAndHazards();
  }

  function activateMission(
    idx,
    { notify = true, allowPreview = true, allowAtmosphere = true } = {}
  ) {
    activeIndex = idx;
    const active = instances[activeIndex];
    active.stage = 1;
    active.ring.position.set(0, 0.12, 0);
    syncSquadAndRadar();
    if (notify && onMissionActivate) {
      onMissionActivate(active.spec, { allowPreview, allowAtmosphere });
    }
    return active.spec;
  }

  function syncRadarAndHazards() {
    const active = instances[activeIndex];
    const tgt = getActiveStageTarget(active);
    if (active && tgt) {
      radar.setMissionTarget({
        x: tgt.x,
        y: active.root.position.y,
        z: tgt.z,
        label: tgt.zone.toUpperCase(),
        type: 'crisis',
      });
    }

    const hazards = [];
    for (const inst of instances) {
      if (inst.spec.level === activeLevel && !inst.solved && inst.spec.hazard) {
        const itgt = getActiveStageTarget(inst);
        hazards.push({
          x: itgt.x,
          z: itgt.z,
          radius: inst.spec.hazard.radius,
          type: inst.spec.hazard.type,
        });
      }
    }
    npcManager.setHazards(hazards);

    if (onProgressChange) {
      const mergedActive = active
        ? {
            ...active.spec,
            ...(active.stage === 2 && active.spec.stage2 ? active.spec.stage2 : {}),
            id: active.spec.id,
            title: active.spec.title,
            level: activeLevel,
          }
        : null;
      const lvlProgress = getLevelSolvedCount(activeLevel);
      const lvlSpec = getLevelSpec(activeLevel);
      onProgressChange({
        missionsSolved: lvlProgress.solved,
        totalCatalog: lvlProgress.total,
        totalCampaignSolved: missionsSolved,
        activeLevel,
        levelSpec: lvlSpec,
        campaign: getCampaignState(),
        stabilityPct: computeStabilityPct(),
        activeMission: mergedActive,
        recruitedSquad: Array.from(recruitedSquad),
        timeRemaining,
        timeLimitSec: lvlSpec.timeLimitSec,
        impact: getImpactMetrics(),
      });
    }
  }

  function resetInstanceVisuals(inst, solved) {
    inst.solved = solved;
    inst.stage = 1;
    inst.ring.position.set(0, 0.12, 0);
    inst.statusMat.color.setHex(solved ? 0x1aff80 : 0xff3b3b);
    inst.statusMat.emissive.setHex(solved ? 0x00ff7a : 0xff2424);
    inst.ringMat.color.setHex(solved ? 0x1aff80 : 0xff6b3d);
    inst.ringMat.opacity = solved ? 0.35 : 0.72;
    if (inst.updateVisuals) {
      inst.updateVisuals(solved ? 1 : 0, 0, false, null);
    }
  }

  function startLevel(levelNum, { notify = true } = {}) {
    if (repairState.active) {
      repairState.active = false;
      hero.setTool('none');
      hero.setState('idle');
    }
    const targetLevel = Math.max(1, Math.min(LEVEL_CATALOG.length, Number(levelNum) || 1));
    if (targetLevel > campaignProgress.unlockedLevel) return null;

    activeLevel = targetLevel;
    levelLocked = true;
    levelTimerExpired = false;
    const lvlSpec = getLevelSpec(activeLevel);
    timeRemaining = lvlSpec.timeLimitSec;
    lowTimeWarned = false;
    expiredWarned = false;

    // Unlock squad members from prior completed levels so replay runs feel consistent
    recruitedSquad.clear();
    for (const m of MISSION_CATALOG) {
      if (m.level < activeLevel && m.recruitMember) {
        recruitedSquad.add(m.recruitMember);
      }
    }

    // Activate only missions belonging to activeLevel; keep other levels hidden/inactive
    let firstIdx = -1;
    for (let i = 0; i < instances.length; i++) {
      const inst = instances[i];
      const inLevel = inst.spec.level === activeLevel;
      inst.root.visible = inLevel;
      if (inst.collider) inst.collider.active = inLevel;
      if (inLevel) {
        resetInstanceVisuals(inst, false);
        if (firstIdx < 0) firstIdx = i;
      } else {
        resetInstanceVisuals(inst, true);
      }
    }

    if (firstIdx >= 0) {
      activateMission(firstIdx, { notify, allowPreview: true, allowAtmosphere: true });
    }
    return lvlSpec;
  }

  function resetCampaignProgress() {
    campaignProgress.unlockedLevel = 1;
    for (const lvl of LEVEL_CATALOG) {
      campaignProgress.levels[lvl.level] = {
        completed: false,
        stars: 0,
        bestTimeUsedSec: null,
        bestStabilityPct: 0,
      };
    }
    missionsSolved = 0;
    bonusStability = 0;
    commutersRescued = 0;
    gridlockHoursSaved = 0;
    floodwaterDrainedKL = 0;
    completedIds.clear();
    saveCampaignProgress(campaignProgress);
    return startLevel(1, { notify: true });
  }

  function nextMission() {
    if (repairState.active) return false;
    const lvlIndices = getLevelMissionIndices(activeLevel);
    if (lvlIndices.length === 0) return false;
    const curPos = lvlIndices.indexOf(activeIndex);
    let nextIdx = activeIndex;
    for (let step = 1; step <= lvlIndices.length; step++) {
      const cand = lvlIndices[(Math.max(0, curPos) + step) % lvlIndices.length];
      if (!instances[cand].solved || step === lvlIndices.length) {
        nextIdx = cand;
        break;
      }
    }
    if (nextIdx === activeIndex) return false;
    return activateMission(nextIdx, { notify: true, allowPreview: false, allowAtmosphere: false });
  }

  function focusMissionByZone(zoneQuery) {
    // Locked-level rule: never leave activeLevel via OpenVINO hotspot routing
    if (repairState.active || !zoneQuery) return null;
    const q = String(zoneQuery).toLowerCase().trim();
    const lvlIndices = getLevelMissionIndices(activeLevel);
    const matchedIdx = lvlIndices.find(
      (idx) =>
        !instances[idx].solved &&
        (instances[idx].spec.zone.toLowerCase().includes(q) ||
          instances[idx].spec.title.toLowerCase().includes(q))
    );
    if (matchedIdx !== undefined && matchedIdx >= 0) {
      return activateMission(matchedIdx, {
        notify: true,
        allowPreview: false,
        allowAtmosphere: false,
      });
    }
    return null;
  }

  function pickPredictedCandidate(zoneHint = null) {
    const lvlIndices = getLevelMissionIndices(activeLevel);
    const unsolved = lvlIndices.filter((idx) => idx !== activeIndex && !instances[idx].solved);
    if (unsolved.length === 0) return null;
    if (zoneHint) {
      const q = String(zoneHint).toLowerCase();
      const matched = unsolved.find(
        (idx) =>
          instances[idx].spec.zone.toLowerCase().includes(q) ||
          instances[idx].spec.title.toLowerCase().includes(q)
      );
      if (matched !== undefined) return instances[matched].spec;
    }
    return instances[unsolved[0]].spec;
  }

  // Passive advisory ONLY: NEVER overwrites activeLevel, activeIndex, or 3D GPS route
  function triggerDynamicAICrisis(zoneHint = null) {
    return pickPredictedCandidate(zoneHint);
  }

  function computeTargetWorkAnchor(active, tgt, progress = 0) {
    const dyn = active.getDynamicWorkAnchor ? active.getDynamicWorkAnchor(progress, active.stage) : null;
    const off = dyn || tgt.workOffset;
    const dx = dyn ? dyn.dx : off.x;
    const dz = dyn ? dyn.dz : off.z;
    const yaw = dyn ? dyn.yaw : off.yaw;
    const wx = tgt.x + dx;
    const wz = tgt.z + dz;
    const wy = snapSurfaceY(wx, active.root.position.y + 1.5, wz, 3);
    return { wx, wy, wz, yaw, wheelAngle: dyn ? dyn.wheelAngle : undefined };
  }

  function startRepair(heroPos, inVehicle) {
    if (repairState.active || inVehicle) return false;
    const active = instances[activeIndex];
    if (!active) return false;
    const tgt = getActiveStageTarget(active);
    const anchor = computeTargetWorkAnchor(active, tgt, 0);

    const dAnchor = Math.hypot(heroPos.x - anchor.wx, heroPos.z - anchor.wz);
    const dCenter = Math.hypot(heroPos.x - tgt.x, heroPos.z - tgt.z);
    if (dAnchor > 3.5 && dCenter > 5.0) return false;

    repairState.active = true;
    repairState.missionIdx = activeIndex;
    repairState.approachTimer = 0;
    repairState.approachDur = 0.35;
    repairState.approachStartPos.copy(heroPos);
    repairState.approachStartYaw = hero.mesh.rotation.y;
    repairState.timer = 0;
    repairState.duration = tgt.duration;
    repairState.workPos.set(anchor.wx, anchor.wy, anchor.wz);
    repairState.workYaw = anchor.yaw;

    hero.setTool('none');
    return true;
  }

  function getActivePrompt(heroPos, inVehicle) {
    if (repairState.active) {
      const m = instances[repairState.missionIdx];
      const tgt = getActiveStageTarget(m);
      if (repairState.approachTimer < repairState.approachDur) {
        return `MOVING TO POSITION: ${tgt.zone.toUpperCase()}...`;
      }
      const pct = Math.min(100, Math.round((repairState.timer / repairState.duration) * 100));
      return `REPAIRING: ${tgt.zone.toUpperCase()} (${pct}%)`;
    }
    const active = instances[activeIndex];
    if (!active) return null;
    const tgt = getActiveStageTarget(active);
    const anchor = computeTargetWorkAnchor(active, tgt, 0);
    const dAnchor = Math.hypot(heroPos.x - anchor.wx, heroPos.z - anchor.wz);
    const dCenter = Math.hypot(heroPos.x - tgt.x, heroPos.z - tgt.z);
    if (dAnchor <= 3.5 || dCenter <= 5.0) {
      if (inVehicle) return 'EXIT VEHICLE [F] TO PERFORM MANUAL REPAIR';
      return `PRESS [E] TO ${tgt.actionDesc.toUpperCase()}`;
    }
    return null;
  }

  function getRepairCameraPose() {
    if (!repairState.active) return null;
    const yaw = hero.mesh.rotation.y;
    // Close 3/4 over-the-shoulder angle (~2.4m away) framing hero's hands/tool & target object
    const backX = Math.sin(yaw);
    const backZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    tmpCamPos.set(
      hero.mesh.position.x + backX * 2.15 + rightX * 1.05,
      hero.mesh.position.y + 1.56,
      hero.mesh.position.z + backZ * 2.15 + rightZ * 1.05
    );
    tmpCamLook.set(
      hero.mesh.position.x - backX * 0.85,
      hero.mesh.position.y + 1.02,
      hero.mesh.position.z - backZ * 0.85
    );
    return { position: tmpCamPos, lookAt: tmpCamLook };
  }

  // Initialize HUD & radar on Level 1 (broadcast fired explicitly after audio/HUD bind)
  startLevel(1, { notify: false });

  return {
    instances,
    registerColliders(colliders) {
      for (const inst of instances) {
        if (inst.collider) colliders.push(inst.collider);
      }
    },
    initMissionBroadcast() {
      const active = instances[activeIndex];
      if (active && onMissionActivate) {
        onMissionActivate(active.spec);
      }
    },
    startLevel,
    resetCampaignProgress,
    getCampaignState,
    getActiveLevel: () => activeLevel,
    isLevelLocked: () => levelLocked,
    getActiveMission() {
      const active = instances[activeIndex];
      if (!active) return null;
      const tgt = getActiveStageTarget(active);
      return {
        ...active.spec,
        ...tgt,
        id: active.spec.id,
        title: active.spec.title,
        stage: active.stage,
        level: activeLevel,
      };
    },
    isRepairing() {
      return repairState.active;
    },
    getRepairingMission() {
      if (!repairState.active) return null;
      const inst = instances[repairState.missionIdx];
      const tgt = getActiveStageTarget(inst);
      return { ...inst.spec, ...tgt, id: inst.spec.id, title: inst.spec.title };
    },
    getRecruitedSquad() {
      return Array.from(recruitedSquad);
    },
    getTimerState() {
      const lvlSpec = getLevelSpec(activeLevel);
      return {
        timeRemaining,
        timeLimitSec: lvlSpec.timeLimitSec,
      };
    },
    getStats() {
      const lvlProgress = getLevelSolvedCount(activeLevel);
      return {
        missionsSolved: lvlProgress.solved,
        totalCatalog: lvlProgress.total,
        totalCampaignSolved: missionsSolved,
        activeLevel,
        stabilityPct: computeStabilityPct(),
        recruitedSquad: Array.from(recruitedSquad),
        impact: getImpactMetrics(),
        campaign: getCampaignState(),
      };
    },
    triggerDynamicAICrisis,
    startRepair,
    nextMission,
    focusMissionByZone,
    getActivePrompt,
    getRepairCameraPose,
    update(dt, elapsed, { greenCorridorActive = false } = {}) {
      let finishedBanner = null;
      let fastFinish = false;
      let recruitedInfo = null;
      let radioAlert = null;
      let stageAdvance = null;
      let levelComplete = null;
      let levelExpired = null;

      if (greenCorridorActive) {
        gridlockHoursSaved += dt * 0.45;
      }

      const activeInst = instances[activeIndex];
      const lvlSpec = getLevelSpec(activeLevel);
      if (!repairState.active && activeInst && !levelTimerExpired && timeRemaining > 0) {
        timeRemaining = Math.max(0, timeRemaining - dt);
        if (timeRemaining <= 25 && timeRemaining > 0 && !lowTimeWarned) {
          lowTimeWarned = true;
          radioAlert = {
            urgent: true,
            text: `Dispatch Priya: Less than 25s left in Level ${activeLevel}! Move in now to lock your 3-Star Stability rating!`,
          };
        } else if (timeRemaining <= 0 && !expiredWarned) {
          expiredWarned = true;
          levelTimerExpired = true;
          levelExpired = {
            level: activeLevel,
            title: lvlSpec.title,
            district: lvlSpec.district,
          };
          radioAlert = {
            urgent: true,
            text: `Dispatch Priya: Level ${activeLevel} timer expired! Open the Command Dashboard [TAB] to retry or select another level.`,
          };
        }
      }

      if (repairState.active) {
        const inst = instances[repairState.missionIdx];
        const tgt = getActiveStageTarget(inst);

        // Phase A: Smooth 0.35s auto-walk & turn onto exact workAnchor before tool contact
        if (repairState.approachTimer < repairState.approachDur) {
          repairState.approachTimer = Math.min(repairState.approachDur, repairState.approachTimer + dt);
          const aT = repairState.approachTimer / repairState.approachDur;
          const smoothT = aT * aT * (3 - 2 * aT);
          hero.mesh.position.lerpVectors(repairState.approachStartPos, repairState.workPos, smoothT);

          let yawDiff = repairState.workYaw - repairState.approachStartYaw;
          while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
          while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
          hero.mesh.rotation.y = repairState.approachStartYaw + yawDiff * smoothT;
          hero.update(dt, 'walk', { speedRatio: 0.55 });
          if (repairState.approachTimer >= repairState.approachDur) {
            hero.setTool(tgt.tool);
          }
          if (inst.updateVisuals) {
            inst.updateVisuals(0, elapsed, false, null, inst.stage);
          }
          return {
            finishedMission: finishedBanner,
            fastFinish,
            recruitedInfo,
            radioAlert,
            stageAdvance,
            levelComplete,
            levelExpired,
          };
        }

        // Phase B: Locked object-coupled manual repair & tool animation
        repairState.timer += dt;
        const progress = Math.min(1, repairState.timer / repairState.duration);
        const anchor = computeTargetWorkAnchor(inst, tgt, progress);
        repairState.workPos.set(anchor.wx, anchor.wy, anchor.wz);
        repairState.workYaw = anchor.yaw;

        hero.mesh.position.lerp(repairState.workPos, Math.min(1, dt * 16));
        let yawDiff = repairState.workYaw - hero.mesh.rotation.y;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        hero.mesh.rotation.y += yawDiff * Math.min(1, dt * 16);

        // For banyan mission, transition from handsaw (0..0.65) to crowbar cable hook (0.65..1.0)
        if (inst.spec.type === 'banyan' && progress > 0.65) {
          hero.setTool('crowbar');
        }
        hero.update(dt, tgt.anim, {
          phaseProgress: progress,
          wheelAngle: anchor.wheelAngle,
        });

        let nozzleLocal = null;
        if (inst.spec.type === 'fire' || inst.spec.type === 'highrise_fire') {
          hero.getExtinguisherTipWorld(tmpNozzleWorld);
          nozzleLocal = tmpNozzleWorld.clone().sub(inst.root.position);
        }

        if (inst.updateVisuals) {
          inst.updateVisuals(progress, elapsed, true, nozzleLocal, inst.stage);
        }

        if (progress >= 1) {
          repairState.active = false;
          hero.setTool('none');
          hero.setState('idle');

          if (inst.stage === 1 && inst.spec.stage2) {
            inst.stage = 2;
            const s2 = inst.spec.stage2;
            inst.ring.position.set(s2.x - inst.spec.x, 0.12, s2.z - inst.spec.z);
            stageAdvance = s2;
            radioAlert = {
              urgent: false,
              text: `Dispatch Priya: Phase 1 clear! Now ${s2.actionDesc} at ${s2.zone}.`,
            };
            syncSquadAndRadar();
          } else {
            inst.onSolved();
            if (inst.updateVisuals) inst.updateVisuals(1, elapsed, false, null);

            missionsSolved += 1;
            completedIds.add(inst.spec.id);

            // Real-time Bengaluru City Impact accumulation
            const imp = inst.spec.impact || {};
            commutersRescued +=
              imp.commuters ??
              (inst.spec.type === 'bus_clear' || inst.spec.type === 'pileup' ? 14 : 10);
            gridlockHoursSaved +=
              imp.gridlockHours ??
              (inst.spec.type === 'signal' || inst.spec.type === 'bus_clear' ? 32 : 18);
            floodwaterDrainedKL +=
              imp.floodKL ??
              (inst.spec.type === 'drain' || inst.spec.type === 'sluice' ? 85 : 0);

            if (timeRemaining >= lvlSpec.timeLimitSec * 0.25) {
              fastFinish = true;
              bonusStability = Math.min(18, bonusStability + 2);
            }

            if (inst.spec.recruitMember && !recruitedSquad.has(inst.spec.recruitMember)) {
              recruitedSquad.add(inst.spec.recruitMember);
              recruitedInfo = {
                id: inst.spec.recruitMember,
                name: inst.spec.recruitName || inst.spec.recruitMember,
                msg: inst.spec.recruitMsg || `${inst.spec.recruitMember} joined Bengaluru Rescue Squad!`,
              };
            }

            npcManager.celebrateNear(inst.root.position, 60, 6.5);
            finishedBanner = inst.spec;

            const lvlCount = getLevelSolvedCount(activeLevel);
            if (lvlCount.solved >= lvlCount.total) {
              // Level completed! Calculate 1-3 Stars & save to localStorage
              const timeRatio = Math.max(0, Math.min(1, timeRemaining / lvlSpec.timeLimitSec));
              const timeUsedSec = Math.max(1, Math.round(lvlSpec.timeLimitSec - timeRemaining));
              const levelStability = Math.min(
                100,
                Math.round(70 + timeRatio * 24 + (greenCorridorActive ? 6 : 3))
              );
              const stabilityGained = Math.max(12, Math.round(levelStability - 50));
              const stars =
                timeRatio >= 0.3 && levelStability >= 82
                  ? 3
                  : timeRatio >= 0.12 || levelStability >= 74
                  ? 2
                  : 1;

              const prev = campaignProgress.levels[activeLevel] || {
                completed: false,
                stars: 0,
                bestTimeUsedSec: null,
                bestStabilityPct: 0,
              };
              campaignProgress.levels[activeLevel] = {
                completed: true,
                stars: Math.max(prev.stars || 0, stars),
                bestTimeUsedSec:
                  prev.bestTimeUsedSec === null
                    ? timeUsedSec
                    : Math.min(prev.bestTimeUsedSec, timeUsedSec),
                bestStabilityPct: Math.max(prev.bestStabilityPct || 0, levelStability),
              };
              const newlyUnlocked =
                activeLevel < LEVEL_CATALOG.length &&
                campaignProgress.unlockedLevel < activeLevel + 1;
              if (activeLevel < LEVEL_CATALOG.length) {
                campaignProgress.unlockedLevel = Math.max(
                  campaignProgress.unlockedLevel,
                  activeLevel + 1
                );
              }
              saveCampaignProgress(campaignProgress);
              syncSquadAndRadar();

              levelComplete = {
                level: activeLevel,
                title: lvlSpec.title,
                district: lvlSpec.district,
                stars,
                timeUsedSec,
                stabilityPct: levelStability,
                stabilityGained,
                tasksCompleted: lvlCount.total,
                unlockedLevel: campaignProgress.unlockedLevel,
                newlyUnlocked,
                nextLevelSpec:
                  activeLevel < LEVEL_CATALOG.length ? getLevelSpec(activeLevel + 1) : null,
              };
            } else {
              // Advance strictly to next unsolved mission within activeLevel
              nextMission();
            }
          }
        }
      }

      // Idle ambient animations & obstacle collider sync ONLY for activeLevel props
      for (let i = 0; i < instances.length; i++) {
        const inst = instances[i];
        const inLevel = inst.spec.level === activeLevel;
        if (inst.collider) {
          inst.collider.active =
            inLevel && !inst.solved && !(repairState.active && i === repairState.missionIdx);
        }
        if (!inLevel) continue;
        if (repairState.active && i === repairState.missionIdx) continue;
        const pulse = 1 + Math.sin(elapsed * 4 + i) * 0.08;
        inst.ring.scale.set(pulse, pulse, 1);
        if (inst.updateVisuals) {
          inst.updateVisuals(inst.solved || inst.stage === 2 ? 1 : 0, elapsed, false, null, inst.stage);
        }
      }

      return {
        finishedMission: finishedBanner,
        fastFinish,
        recruitedInfo,
        radioAlert,
        stageAdvance,
        levelComplete,
        levelExpired,
      };
    },
  };
}
