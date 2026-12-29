import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  PhoneCall, Play, Pause, Eye, Calendar as CalendarIcon, ChevronDown,
  ChevronLeft, ChevronRight, Download, Volume2, User,
  CheckCircle2, FileText, Clock, Sparkles, Maximize2, Minimize2, Search, X, Mic
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

// Procedural Patient Pool for dynamic calls
const patientPool = [
  { name: 'Shyam Sundar', phone: '+91 63023 28008', id: 'P0011', age: 32, gender: 'Male', doctor: 'Dr. Arjun Patel', dept: 'Cardiology', symptoms: 'Mild palpitations' },
  { name: 'Pavithra', phone: '+91 97901 23456', id: 'P0015', age: 29, gender: 'Female', doctor: 'Dr. Kavita Singh', dept: 'Gynecology', symptoms: 'Routine checkup' },
  { name: 'Gowtham', phone: '+91 97032 05459', id: 'P0012', age: 28, gender: 'Male', doctor: 'Dr. Kiran Mehta', dept: 'General Medicine', symptoms: 'Persistent cough' },
  { name: 'Kiran Mehta', phone: '+91 98765 43210', id: 'P0013', age: 35, gender: 'Male', doctor: 'Dr. Priya Nair', dept: 'Pediatrics', symptoms: 'Child fever consultation' },
  { name: 'Sneha Roy', phone: '+91 98445 67890', id: 'P0019', age: 28, gender: 'Female', doctor: 'Dr. Sameer Bose', dept: 'Neurology', symptoms: 'Migraine episodes' },
  { name: 'Selva Kumar', phone: '+91 98405 67890', id: 'P0014', age: 42, gender: 'Male', doctor: 'Dr. Anjali Mehta', dept: 'Dermatology', symptoms: 'Skin rash treatment' }
];

function generateAICallsForDate(date, baseCalls) {
  if (!date) return baseCalls;

  const d = date.getDate();
  const m = date.getMonth(); // 0-indexed
  const y = date.getFullYear();

  // If selecting May 2025 matching the 3 base calls
  if (y === 2025 && m === 4) { // Month 4 is May
    if (d === 16) return baseCalls.filter(c => c.id === 'AI-101');
    if (d === 15) return baseCalls.filter(c => c.id === 'AI-102');
    if (d === 14) return baseCalls.filter(c => c.id === 'AI-103');
  }

  // Check if any baseCalls match this date
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthStr = months[m];
  const matchedBase = baseCalls.filter(c => String(c.timeOfCall || '').includes(`${d} ${monthStr} ${y}`));
  if (matchedBase.length > 0) return matchedBase;

  // Otherwise, deterministically generate 2 to 3 calls for this date
  const seed = y * 10000 + (m + 1) * 100 + d;
  let s = Math.abs(seed);
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  const callCount = 2 + Math.floor(rand() * 2); // 2 or 3 calls
  const pOffset = Math.floor(rand() * patientPool.length);

  const times = ['09:15 AM', '11:30 AM', '02:45 PM', '04:20 PM'];
  const callTypes = ['Appointment Booking', 'Reschedule', 'Appointment Booking', 'Follow-up'];
  const durations = ['00:38', '00:45', '00:32', '00:54'];

  const results = [];
  for (let i = 0; i < callCount; i++) {
    const p = patientPool[(pOffset + i) % patientPool.length];
    const time = times[i % times.length];
    const callType = callTypes[(i + Math.floor(rand() * 2)) % callTypes.length];
    const status = rand() > 0.2 ? 'Completed' : 'Cancelled';
    const duration = durations[i % durations.length];

    const timeOfCall = `${d} ${monthStr} ${y} ${time}`;
    const nextDate = `${d + 2} ${monthStr} ${y}`;

    results.push({
      id: `AI-${y}${m + 1}${d}-${i + 1}`,
      timeOfCall: timeOfCall,
      patientName: p.name,
      patientPhone: p.phone,
      patientId: p.id,
      patientAge: p.age,
      patientGender: p.gender,
      isNewPatient: i === 0,
      callType: callType,
      status: status,
      duration: duration,
      aiAgent: 'SecurAI Voice Agent',
      callSummary: `${p.name} called via AI voice agent for ${callType.toLowerCase()} with ${p.doctor} at the ${p.dept} department. ${status === 'Completed' ? 'The appointment slot was successfully verified and confirmed.' : 'Call was disconnected or cancelled by caller.'}`,
      appointmentDetails: {
        date: nextDate,
        time: time,
        doctor: p.doctor,
        department: p.dept,
        purpose: callType
      },
      patientDetailsGathered: {
        fullName: p.name,
        phone: p.phone,
        age: p.age,
        gender: p.gender,
        symptoms: p.symptoms,
        preferredDate: nextDate,
        preferredTime: time,
        additionalNotes: status === 'Completed' ? 'Confirmed by SecurAI Voice' : 'Cancelled by patient'
      },
      transcript: [
        { speaker: 'AI Agent', time: `${time}:02`, text: 'Hello! Thank you for calling SecurClinic. This is SecurAI voice assistant. How may I assist your appointment today?' },
        { speaker: p.name, time: `${time}:08`, text: `Hello, I would like to schedule a consultation with ${p.doctor} in ${p.dept}.` },
        { speaker: 'AI Agent', time: `${time}:15`, text: `Certainly, ${p.name}. I found an available slot on ${nextDate} at ${time}. Would you like me to book this for you?` },
        { speaker: p.name, time: `${time}:23`, text: status === 'Completed' ? `Yes, that time is perfect. Please go ahead and book it for me.` : `Actually, that time doesn't work for me right now. I will call back later, thank you.` },
        { speaker: 'AI Agent', time: `${time}:30`, text: status === 'Completed' ? `Your appointment has been successfully scheduled! We have sent a confirmation text message to your phone. Have a great day!` : `No problem at all. Feel free to call us back anytime. Have a wonderful day!` }
      ]
    });
  }

  return results;
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const yearList = Array.from({ length: 11 }, (_, i) => 2022 + i);

const formatButtonLabel = (date) => {
  if (!date) return 'Date';
  const today = new Date();
  const isToday =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formatted = `${date.getDate()} ${shortMonths[date.getMonth()]} ${date.getFullYear()}`;
  return isToday ? `Today (${formatted})` : formatted;
};

const formatSeconds = (sec) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

/**
 * FluidVoiceWave: Ethereal flowing multi-ribbon fluid frequency waves
 * mixing glowing light blue (#38BDF8, #60A5FA) and vibrant purple (#A855F7, #C084FC)
 * strictly rendered on a clean white (#FFFFFF) background with tapered needle endpoints.
 */
function FluidVoiceWave({ isPlaying = false, height = 36, width = '100%', style = {} }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const animFrameRef = useRef(null);
  const stateRef = useRef({
    phase1: 0,
    phase2: 1.4,
    phase3: 2.8,
    t: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      const container = containerRef.current;
      const w = (container && container.clientWidth > 0)
        ? container.clientWidth
        : (typeof width === 'number' ? width : 260);
      const h = height;

      // Handle Retina / HiDPI screens
      const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
      const targetW = Math.floor(w * dpr);
      const targetH = Math.floor(h * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Clean Pure White Background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);

      if (w < 12) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      const st = stateRef.current;
      const speed = isPlaying ? 0.042 : 0.009;
      st.phase1 += speed;
      st.phase2 += speed * 1.18;
      st.phase3 += speed * 0.88;
      st.t += isPlaying ? 0.045 : 0.01;

      const midY = h / 2;
      // Amplitude parameters
      const baseAmp = isPlaying ? (h * 0.38) : (h * 0.24);
      const ampMod = isPlaying ? (1 + 0.16 * Math.sin(st.t * 2.2)) : 1;
      const currentAmp = baseAmp * ampMod;

      // Glowing light blue to purple linear gradients
      // Gradient 1: Sky Blue (#38BDF8) -> Indigo (#818CF8) -> Purple (#A855F7)
      const grad1 = ctx.createLinearGradient(0, 0, w, 0);
      grad1.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
      grad1.addColorStop(0.25, 'rgba(56, 189, 248, 0.9)');
      grad1.addColorStop(0.65, 'rgba(168, 85, 247, 0.95)');
      grad1.addColorStop(0.9, 'rgba(192, 132, 252, 0.85)');
      grad1.addColorStop(1, 'rgba(192, 132, 252, 0.15)');

      // Gradient 2: Ocean Blue (#0EA5E9) -> Violet (#8B5CF6) -> Deep Purple (#9333EA)
      const grad2 = ctx.createLinearGradient(0, 0, w, 0);
      grad2.addColorStop(0, 'rgba(14, 165, 233, 0.1)');
      grad2.addColorStop(0.3, 'rgba(96, 165, 250, 0.85)');
      grad2.addColorStop(0.7, 'rgba(147, 51, 234, 0.9)');
      grad2.addColorStop(0.9, 'rgba(232, 121, 249, 0.85)');
      grad2.addColorStop(1, 'rgba(232, 121, 249, 0.1)');

      // Gradient 3: Translucent intertwined ribbon fill
      const gradRibbon = ctx.createLinearGradient(0, 0, w, 0);
      gradRibbon.addColorStop(0, 'rgba(56, 189, 248, 0.02)');
      gradRibbon.addColorStop(0.3, 'rgba(96, 165, 250, 0.28)');
      gradRibbon.addColorStop(0.68, 'rgba(168, 85, 247, 0.32)');
      gradRibbon.addColorStop(1, 'rgba(192, 132, 252, 0.02)');

      const step = Math.max(2, Math.floor(w / 140));
      const points1 = [];
      const points2 = [];
      const points3 = [];

      for (let x = 0; x <= w; x += step) {
        const normX = x / w;
        // Window envelope: tapers to needle points at ends (x=0 and x=w) like reference image
        const env = Math.pow(Math.sin(normX * Math.PI), 1.6);

        // Harmonic fluid sine curves
        const y1 = midY + Math.sin(normX * Math.PI * 3.8 + st.phase1) * currentAmp * env;
        const y2 = midY - Math.sin(normX * Math.PI * 4.4 + st.phase2) * (currentAmp * 0.88) * env;
        const y3 = midY + Math.cos(normX * Math.PI * 5.2 + st.phase3) * (currentAmp * 0.58) * env;

        points1.push({ x, y: y1 });
        points2.push({ x, y: y2 });
        points3.push({ x, y: y3 });
      }

      // 1. Draw Translucent Ribbon Fill between Wave 1 and Wave 2 (intertwined silk ribbon)
      if (points1.length > 0 && points2.length > 0) {
        ctx.beginPath();
        ctx.moveTo(points1[0].x, points1[0].y);
        for (let i = 1; i < points1.length; i++) {
          ctx.lineTo(points1[i].x, points1[i].y);
        }
        for (let i = points2.length - 1; i >= 0; i--) {
          ctx.lineTo(points2[i].x, points2[i].y);
        }
        ctx.closePath();
        ctx.fillStyle = gradRibbon;
        ctx.fill();
      }

      // 2. Draw Translucent Ribbon Fill between Wave 2 and Wave 3
      if (points2.length > 0 && points3.length > 0) {
        ctx.beginPath();
        ctx.moveTo(points2[0].x, points2[0].y);
        for (let i = 1; i < points2.length; i++) {
          ctx.lineTo(points2[i].x, points2[i].y);
        }
        for (let i = points3.length - 1; i >= 0; i--) {
          ctx.lineTo(points3[i].x, points3[i].y);
        }
        ctx.closePath();
        ctx.fillStyle = gradRibbon;
        ctx.fill();
      }

      // 3. Central horizon needle guide line (delicate zero-axis glow)
      ctx.beginPath();
      const horizonGrad = ctx.createLinearGradient(0, 0, w, 0);
      horizonGrad.addColorStop(0, 'rgba(56, 189, 248, 0.0)');
      horizonGrad.addColorStop(0.25, 'rgba(56, 189, 248, 0.45)');
      horizonGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.65)');
      horizonGrad.addColorStop(0.75, 'rgba(192, 132, 252, 0.45)');
      horizonGrad.addColorStop(1, 'rgba(192, 132, 252, 0.0)');
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 1;
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // 4. Draw Primary Wave 1 Stroke (Glowing Sky Blue -> Purple)
      ctx.beginPath();
      ctx.strokeStyle = grad1;
      ctx.lineWidth = isPlaying ? 2.4 : 1.8;
      ctx.shadowColor = 'rgba(168, 85, 247, 0.45)';
      ctx.shadowBlur = isPlaying ? 9 : 5;
      for (let i = 0; i < points1.length; i++) {
        if (i === 0) ctx.moveTo(points1[i].x, points1[i].y);
        else {
          const xc = (points1[i - 1].x + points1[i].x) / 2;
          const yc = (points1[i - 1].y + points1[i].y) / 2;
          ctx.quadraticCurveTo(points1[i - 1].x, points1[i - 1].y, xc, yc);
        }
      }
      ctx.stroke();

      // 5. Draw Secondary Wave 2 Stroke (Glowing Ocean Blue -> Violet)
      ctx.beginPath();
      ctx.strokeStyle = grad2;
      ctx.lineWidth = isPlaying ? 2.0 : 1.5;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
      ctx.shadowBlur = isPlaying ? 9 : 5;
      for (let i = 0; i < points2.length; i++) {
        if (i === 0) ctx.moveTo(points2[i].x, points2[i].y);
        else {
          const xc = (points2[i - 1].x + points2[i].x) / 2;
          const yc = (points2[i - 1].y + points2[i].y) / 2;
          ctx.quadraticCurveTo(points2[i - 1].x, points2[i - 1].y, xc, yc);
        }
      }
      ctx.stroke();

      // 6. Draw Wave 3 Stroke (Fine ethereal accent shimmer line)
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.shadowColor = 'rgba(192, 132, 252, 0.35)';
      ctx.shadowBlur = 4;
      for (let i = 0; i < points3.length; i++) {
        if (i === 0) ctx.moveTo(points3[i].x, points3[i].y);
        else {
          const xc = (points3[i - 1].x + points3[i].x) / 2;
          const yc = (points3[i - 1].y + points3[i].y) / 2;
          ctx.quadraticCurveTo(points3[i - 1].x, points3[i - 1].y, xc, yc);
        }
      }
      ctx.stroke();

      // Clear shadow blur for clean canvas performance
      ctx.shadowBlur = 0;

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, height]);

  return (
    <div
      ref={containerRef}
      style={{
        width: width,
        height: height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: '#FFFFFF', // pure clean white only
        borderRadius: 9999,
        position: 'relative',
        ...style
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block'
        }}
      />
    </div>
  );
}

export default function AIAgents() {
  const { aiCalls } = usePortal();
  const [selectedCall, setSelectedCall] = useState(null); // null for table list view, or call object for details view
  const [showFullTranscript, setShowFullTranscript] = useState(false);
  const [isFullViewport, setIsFullViewport] = useState(false);
  const [transcriptSearch, setTranscriptSearch] = useState('');
  const [speakerFilter, setSpeakerFilter] = useState('all'); // 'all' | 'ai' | 'patient'

  // Audio speech synthesis & playback state
  const [playingCallId, setPlayingCallId] = useState(null);
  const [activeTranscriptIndex, setActiveTranscriptIndex] = useState(-1);
  const [playbackSeconds, setPlaybackSeconds] = useState(0);
  const activeCallIdRef = useRef(null);
  const activeTranscriptItemRef = useRef(null);
  const transcriptContainerRef = useRef(null);

  // Auto-scroll transcript container smoothly to active speaking item
  useEffect(() => {
    if (activeTranscriptIndex >= 0 && activeTranscriptItemRef.current) {
      activeTranscriptItemRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeTranscriptIndex]);

  // Close full transcript expanded view on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isFullViewport) {
          setIsFullViewport(false);
        } else if (showFullTranscript) {
          setShowFullTranscript(false);
          setIsFullViewport(false);
          setTranscriptSearch('');
          setSpeakerFilter('all');
        }
      }
    };
    if (showFullTranscript) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showFullTranscript, isFullViewport]);

  // Date selection state (null = All Dates)
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef(null);

  // Calendar navigation state (defaults to May 2025 for base calls or current year)
  const [viewMonth, setViewMonth] = useState(() => (selectedDate ? selectedDate.getMonth() : 4)); // May = 4
  const [viewYear, setViewYear] = useState(() => (selectedDate ? selectedDate.getFullYear() : 2025));

  // Sync calendar view month/year when opening dropdown
  useEffect(() => {
    if (showDatePicker) {
      if (selectedDate) {
        setViewMonth(selectedDate.getMonth());
        setViewYear(selectedDate.getFullYear());
      } else {
        setViewMonth(4); // Default to May 2025 where base calls are located
        setViewYear(2025);
      }
    }
  }, [showDatePicker, selectedDate]);

  // Close date picker on click outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target)) {
        setShowDatePicker(false);
      }
    };
    if (showDatePicker) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showDatePicker]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Playback timer ticker
  useEffect(() => {
    let interval = null;
    if (playingCallId) {
      interval = setInterval(() => {
        setPlaybackSeconds(sec => sec + 1);
      }, 1000);
    } else {
      setPlaybackSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [playingCallId]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleSelectDay = (day, m = viewMonth, y = viewYear) => {
    const newDate = new Date(y, m, day);
    setSelectedDate(newDate);
    setShowDatePicker(false);
  };

  const handleSelectAllDates = () => {
    setSelectedDate(null);
    setShowDatePicker(false);
  };

  const handleGoToToday = () => {
    const today = new Date();
    setSelectedDate(today);
    setViewMonth(today.getMonth());
    setViewYear(today.getFullYear());
    setShowDatePicker(false);
  };

  // Helper: Determine if the patient is male or female
  const isPatientMale = (call) => {
    if (call.patientGender) {
      return call.patientGender.toLowerCase() === 'male';
    }
    const maleNames = ['ramesh', 'shyam', 'gowtham', 'kiran', 'selva', 'abdul', 'mahesh', 'arjun', 'rajesh', 'vivek'];
    const nameLower = (call.patientName || '').toLowerCase();
    return maleNames.some(m => nameLower.includes(m));
  };

  // Recursive turn-by-turn Speech Synthesis function
  const playTranscriptStep = (transcriptList, index, isMale, callId) => {
    if (!transcriptList || index >= transcriptList.length) {
      activeCallIdRef.current = null;
      setPlayingCallId(null);
      setActiveTranscriptIndex(-1);
      return;
    }

    if (activeCallIdRef.current !== callId) {
      return;
    }

    setActiveTranscriptIndex(index);
    const line = transcriptList[index];
    const isAI = line.speaker === 'AI Agent' || line.speaker.toLowerCase().includes('agent');

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Natural human speech processing: humanize patient sounds ("hmm...", "haa...", "yeah...", "aha...")
      let spokenText = line.text;
      if (!isAI) {
        spokenText = spokenText
          .replace(/\bhmm\.\.\./gi, 'Hmm, ')
          .replace(/\bhmm\b/gi, 'Hmm, ')
          .replace(/\bhaa\.\.\./gi, 'haa, ')
          .replace(/\bhaa\b/gi, 'haa, ')
          .replace(/\baha\b/gi, 'aha, ')
          .replace(/\byeah\.\.\./gi, 'Yeah, ');
      }

      const utterance = new SpeechSynthesisUtterance(spokenText);
      const availableVoices = window.speechSynthesis.getVoices() || [];
      const englishVoices = availableVoices.filter(v => v.lang.startsWith('en'));

      if (isAI) {
        // AI Voice: Constant, uniform, crisp digital assistant across ALL calls
        const aiVoice = englishVoices.find(v =>
          v.name.toLowerCase().includes('natural') ||
          v.name.toLowerCase().includes('jenny') ||
          v.name.toLowerCase().includes('zira') ||
          v.name.toLowerCase().includes('samantha')
        ) || englishVoices[0];
        if (aiVoice) utterance.voice = aiVoice;
        utterance.pitch = 1.05; // Constant crisp AI assistant pitch
        utterance.rate = 1.02;  // Uniform clear AI pace
      } else {
        // Patient Voice: Realistic human voice (Male for men, Female for women) with authentic natural conversational cadence
        if (isMale) {
          const maleVoice = englishVoices.find(v =>
            v.name.toLowerCase().includes('david') ||
            v.name.toLowerCase().includes('mark') ||
            v.name.toLowerCase().includes('george') ||
            v.name.toLowerCase().includes('guy') ||
            v.name.toLowerCase().includes('james') ||
            v.name.toLowerCase().includes('male') ||
            v.name.toLowerCase().includes('daniel')
          ) || englishVoices.find(v => !v.name.toLowerCase().includes('zira') && !v.name.toLowerCase().includes('jenny'));
          if (maleVoice) utterance.voice = maleVoice;
          utterance.pitch = 0.84; // Realistic deeper masculine human tone
          utterance.rate = 0.92;  // Natural conversational human pace with breathing room
        } else {
          const femaleVoice = englishVoices.find(v =>
            v.name.toLowerCase().includes('zira') ||
            v.name.toLowerCase().includes('jenny') ||
            v.name.toLowerCase().includes('samantha') ||
            v.name.toLowerCase().includes('victoria') ||
            v.name.toLowerCase().includes('female') ||
            v.name.toLowerCase().includes('karen')
          ) || englishVoices[0];
          if (femaleVoice) utterance.voice = femaleVoice;
          utterance.pitch = 1.15; // Natural warm feminine tone
          utterance.rate = 0.93;  // Natural conversational human pace
        }
      }

      utterance.onend = () => {
        if (activeCallIdRef.current === callId) {
          // Add natural conversational pause between speakers (longer after human thought pause)
          const pauseDuration = isAI ? 450 : 300;
          setTimeout(() => {
            playTranscriptStep(transcriptList, index + 1, isMale, callId);
          }, pauseDuration);
        }
      };

      utterance.onerror = () => {
        if (activeCallIdRef.current === callId) {
          setTimeout(() => {
            playTranscriptStep(transcriptList, index + 1, isMale, callId);
          }, 250);
        }
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  // Toggle voice playback on any call
  const handlePlayToggle = (call) => {
    if (playingCallId === call.id) {
      // Stop speech
      activeCallIdRef.current = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setPlayingCallId(null);
      setActiveTranscriptIndex(-1);
      return;
    }

    // Cancel any previous speech
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    activeCallIdRef.current = call.id;
    setPlayingCallId(call.id);
    setPlaybackSeconds(0);
    setActiveTranscriptIndex(0);

    const isMale = isPatientMale(call);
    playTranscriptStep(call.transcript, 0, isMale, call.id);
  };

  // Play dialogue starting from a specific clicked transcript step / option
  const handlePlayFromStep = (call, stepIndex) => {
    if (playingCallId === call.id && activeTranscriptIndex === stepIndex) {
      // Pause if clicked on currently active step
      activeCallIdRef.current = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setPlayingCallId(null);
      setActiveTranscriptIndex(-1);
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    activeCallIdRef.current = call.id;
    setPlayingCallId(call.id);
    setActiveTranscriptIndex(stepIndex);
    const isMale = isPatientMale(call);
    playTranscriptStep(call.transcript, stepIndex, isMale, call.id);
  };

  const handleBackToDetails = () => {
    setShowFullTranscript(false);
    setIsFullViewport(false);
    setTranscriptSearch('');
    setSpeakerFilter('all');
  };

  const handleBackToTable = () => {
    activeCallIdRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlayingCallId(null);
    setActiveTranscriptIndex(-1);
    setShowFullTranscript(false);
    setIsFullViewport(false);
    setSelectedCall(null);
  };

  // Calls dynamically generated/filtered as per the selected date
  const displayCalls = useMemo(() => {
    return generateAICallsForDate(selectedDate, aiCalls);
  }, [selectedDate, aiCalls]);

  return (
    <div
      className="page-content"
      style={selectedCall ? {
        padding: isFullViewport ? 0 : '10px 24px 14px 24px',
        height: 'calc(100vh - 36px)',
        maxHeight: 'calc(100vh - 36px)',
        boxSizing: 'border-box',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: '100%',
        width: '100%'
      } : {
        padding: '24px 32px'
      }}
    >
      <style>{`
        @keyframes calendarDropdownOpen {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes calendarGridFadeIn {
          from { opacity: 0.3; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes waveformGentle {
          0% { transform: scaleY(0.65); opacity: 0.8; }
          100% { transform: scaleY(1.15); opacity: 1; }
        }
        .ai-transcript-scroll {
          scrollbar-width: thin;
          scrollbar-color: #CBD5E1 transparent;
        }
        .ai-transcript-scroll::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .ai-transcript-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .ai-transcript-scroll::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 9999px;
        }
        .ai-transcript-scroll::-webkit-scrollbar-thumb:hover {
          background: #94A3B8;
        }
        .ai-transcript-item {
          transition: border-color 150ms ease, background 150ms ease, box-shadow 150ms ease;
          box-sizing: border-box;
          width: 100%;
        }
        .ai-transcript-item:hover {
          border-color: #93C5FD !important;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04) !important;
        }
        .ai-transcript-item.active-speaking {
          border: 1.5px solid #2563EB !important;
          border-left: 4px solid #1468EA !important;
          background: #EFF6FF !important;
          box-shadow: 0 4px 16px rgba(20, 104, 234, 0.12) !important;
        }
      `}</style>

      {/* SCREEN 2 / 3: CONVERSATION DETAILS OR FULL SCREEN TRANSCRIPT */}
      {selectedCall ? (
        showFullTranscript ? (
          /* SCREEN 3: CALL TRANSCRIPT — FULL VIEW (No background blur, full screen, with back button) */
          <div
            style={isFullViewport ? {
              position: 'fixed',
              inset: 0,
              zIndex: 99999,
              background: '#F8FAFC',
              padding: '16px 28px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              boxSizing: 'border-box',
              overflow: 'hidden'
            } : {
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              flex: 1,
              minHeight: 0,
              height: '100%',
              overflow: 'hidden'
            }}
          >
            {/* Top Navigation & Header Bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
              paddingBottom: 2
            }}>
              {/* Header Title */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.2px' }}>
                    Call Transcript — Full View
                  </h2>
                  <span style={{ fontSize: 11, background: '#EFF6FF', color: '#1468EA', padding: '2px 8px', borderRadius: 9999, fontWeight: 700 }}>
                    {selectedCall.transcript.length} turns
                  </span>
                </div>
                <p style={{ fontSize: 11.5, color: '#64748B', margin: '2px 0 0 0' }}>
                  {selectedCall.patientName} ({selectedCall.patientId}) with {selectedCall.aiAgent} • {selectedCall.duration}
                </p>
              </div>

              {/* Right Action Controls: Play Audio, Speed, Viewport Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {/* Audio Play/Pause Button */}
                <button
                  onClick={() => handlePlayToggle(selectedCall)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    background: playingCallId === selectedCall.id ? '#EFF6FF' : '#1468EA',
                    border: playingCallId === selectedCall.id ? '1.5px solid #2563EB' : '1px solid #1468EA',
                    color: playingCallId === selectedCall.id ? '#1468EA' : '#FFFFFF',
                    padding: '7px 16px',
                    borderRadius: 10,
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(20, 104, 234, 0.2)',
                    transition: 'all 150ms ease'
                  }}
                >
                  {playingCallId === selectedCall.id ? <Pause size={14} /> : <Play size={14} />}
                  <span>{playingCallId === selectedCall.id ? 'Pause Voice' : 'Play Full Call'}</span>
                </button>

                {/* Duration Tracker */}
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: 700,
                  color: playingCallId === selectedCall.id ? '#1468EA' : '#64748B',
                  fontVariantNumeric: 'tabular-nums',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6
                }}>
                  <Clock size={13} />
                  <span>{formatSeconds(playbackSeconds)} / {selectedCall.duration}</span>
                </div>

                {/* Exit Full Screen Button (Returns to Conversation Details) */}
                <button
                  onClick={handleBackToDetails}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    background: '#FFFFFF',
                    border: '1.5px solid #CBD5E1',
                    color: '#1E293B',
                    padding: '6px 14px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 150ms ease',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#93C5FD';
                    e.currentTarget.style.color = '#1468EA';
                    e.currentTarget.style.background = '#F8FAFC';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = '#CBD5E1';
                    e.currentTarget.style.color = '#1E293B';
                    e.currentTarget.style.background = '#FFFFFF';
                  }}
                  title="Exit full screen and return to conversation details"
                >
                  <Minimize2 size={13} color="#1468EA" />
                  <span>Exit Full Screen</span>
                </button>
              </div>
            </div>

            {/* Patient & Call Metadata Header Strip (Clean, Clear, No Blur) */}
            <div
              className="card"
              style={{
                padding: '9px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexShrink: 0,
                borderRadius: 14,
                background: '#FFFFFF',
                border: '1px solid #E2E8F0'
              }}
            >
              {/* Patient Info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: '#EFF6FF',
                  color: '#1468EA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 13,
                  flexShrink: 0,
                  border: '1.5px solid #BFDBFE'
                }}>
                  {(selectedCall.patientName || 'UC').split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>{selectedCall.patientName}</span>
                    <span className={`badge badge--${selectedCall.status === 'Completed' ? 'success' : 'danger'}`} style={{ padding: '1px 6px', fontSize: 10 }}>
                      ● {selectedCall.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748B', display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span>{selectedCall.patientPhone}</span>
                    <span>•</span>
                    <span>ID: {selectedCall.patientId}</span>
                  </div>
                </div>
              </div>

              {/* Doctor & Dept */}
              <div style={{ fontSize: 11.5, color: '#334155' }}>
                <span style={{ color: '#64748B' }}>Doctor: </span>
                <span style={{ fontWeight: 700 }}>{selectedCall.appointmentDetails?.doctor || 'Dr. Arjun Patel'}</span>
                <span style={{ color: '#94A3B8', margin: '0 6px' }}>|</span>
                <span style={{ color: '#64748B' }}>Dept: </span>
                <span style={{ fontWeight: 600 }}>{selectedCall.appointmentDetails?.department || 'General'}</span>
              </div>

              {/* Call Type & Date */}
              <div style={{ fontSize: 11.5, color: '#334155' }}>
                <span style={{ color: '#64748B' }}>Type: </span>
                <span style={{ fontWeight: 700, color: '#1468EA' }}>{selectedCall.callType}</span>
                <span style={{ color: '#94A3B8', margin: '0 6px' }}>|</span>
                <span style={{ color: '#64748B' }}>Time: </span>
                <span style={{ fontWeight: 600 }}>{selectedCall.timeOfCall}</span>
              </div>

              {/* Waveform Visualization Strip */}
              <div style={{ width: 140, height: 26, flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                <FluidVoiceWave isPlaying={playingCallId === selectedCall.id} height={26} width={140} />
              </div>
            </div>

            {/* Main Full-Screen Transcript Card */}
            <div
              className="card"
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 16,
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)'
              }}
            >
              {/* Filter & Search Bar */}
              <div style={{
                padding: '10px 18px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#F8FAFC',
                gap: 12,
                flexShrink: 0
              }}>
                {/* Speaker Filter Tabs */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {[
                    { key: 'all', label: 'All Turns', count: (selectedCall.transcript || []).length },
                    { key: 'ai', label: 'AI Agent', count: (selectedCall.transcript || []).filter(t => t.speaker === 'AI Agent' || String(t.speaker || '').toLowerCase().includes('agent')).length },
                    { key: 'patient', label: selectedCall.patientName || 'Caller', count: (selectedCall.transcript || []).filter(t => t.speaker !== 'AI Agent' && !String(t.speaker || '').toLowerCase().includes('agent')).length }
                  ].map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setSpeakerFilter(tab.key)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 8,
                        border: speakerFilter === tab.key ? '1px solid #BFDBFE' : '1px solid #E2E8F0',
                        background: speakerFilter === tab.key ? '#EFF6FF' : '#FFFFFF',
                        color: speakerFilter === tab.key ? '#1468EA' : '#64748B',
                        fontSize: 11.5,
                        fontWeight: speakerFilter === tab.key ? 700 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        transition: 'all 120ms ease'
                      }}
                    >
                      <span>{tab.label}</span>
                      <span style={{
                        fontSize: 10,
                        padding: '0 5px',
                        borderRadius: 9999,
                        background: speakerFilter === tab.key ? '#1468EA' : '#F1F5F9',
                        color: speakerFilter === tab.key ? '#FFFFFF' : '#64748B',
                        fontWeight: 700
                      }}>
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Search In Transcript */}
                <div style={{
                  position: 'relative',
                  width: 240,
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <Search size={14} color="#94A3B8" style={{ position: 'absolute', left: 10, pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={transcriptSearch}
                    onChange={e => setTranscriptSearch(e.target.value)}
                    placeholder="Search dialogue..."
                    style={{
                      width: '100%',
                      padding: '5px 10px 5px 30px',
                      fontSize: 12,
                      borderRadius: 8,
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                  {transcriptSearch && (
                    <button
                      onClick={() => setTranscriptSearch('')}
                      style={{
                        position: 'absolute',
                        right: 8,
                        background: 'transparent',
                        border: 'none',
                        color: '#94A3B8',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex'
                      }}
                      title="Clear search"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Dialogue Rows (Full Height & Spacious) */}
              <div
                className="ai-transcript-scroll"
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '16px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10
                }}
              >
                {selectedCall.transcript
                  .map((t, originalIndex) => ({ ...t, originalIndex }))
                  .filter(t => {
                    if (speakerFilter === 'ai') {
                      return t.speaker === 'AI Agent' || t.speaker.toLowerCase().includes('agent');
                    }
                    if (speakerFilter === 'patient') {
                      return t.speaker !== 'AI Agent' && !t.speaker.toLowerCase().includes('agent');
                    }
                    return true;
                  })
                  .filter(t => {
                    if (!transcriptSearch.trim()) return true;
                    return t.text.toLowerCase().includes(transcriptSearch.toLowerCase()) ||
                           t.speaker.toLowerCase().includes(transcriptSearch.toLowerCase());
                  })
                  .map((t) => {
                    const isCurrent = playingCallId === selectedCall.id && activeTranscriptIndex === t.originalIndex;
                    const isAI = t.speaker === 'AI Agent' || t.speaker.toLowerCase().includes('agent');

                    return (
                      <div
                        key={t.originalIndex}
                        onClick={() => handlePlayFromStep(selectedCall, t.originalIndex)}
                        className={`ai-transcript-item ${isCurrent ? 'active-speaking' : ''}`}
                        title={isCurrent ? 'Click to pause' : `Click to play from ${t.speaker}'s speech`}
                        style={{
                          display: 'flex',
                          gap: 14,
                          padding: '12px 18px',
                          borderRadius: 14,
                          background: isCurrent ? '#EFF6FF' : isAI ? '#F8FAFC' : '#FFFFFF',
                          border: isCurrent ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                          borderLeft: isCurrent ? '4px solid #1468EA' : isAI ? '3px solid #BFDBFE' : '1px solid #E2E8F0',
                          boxShadow: isCurrent ? '0 4px 14px rgba(20, 104, 234, 0.12)' : '0 1px 2px rgba(0,0,0,0.02)',
                          cursor: 'pointer',
                          alignItems: 'flex-start',
                          boxSizing: 'border-box',
                          width: '100%',
                          transition: 'all 150ms ease'
                        }}
                      >
                        {/* Avatar */}
                        <div style={{
                          width: 34, height: 34, borderRadius: '50%',
                          background: isAI ? '#1468EA' : '#475569',
                          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0, fontSize: 13, fontWeight: 700, marginTop: 1
                        }}>
                          {isAI ? <Sparkles size={16} /> : <User size={16} />}
                        </div>

                        {/* Content */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: 13.5, fontWeight: 700, color: isCurrent ? '#1468EA' : '#0F172A' }}>
                                {t.speaker}
                              </span>
                              {isAI && (
                                <span style={{ fontSize: 10, background: '#EFF6FF', color: '#1468EA', padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>
                                  AI Voice
                                </span>
                              )}
                              {isCurrent && (
                                <span style={{
                                  fontSize: 10,
                                  background: '#2563EB',
                                  color: '#FFFFFF',
                                  padding: '1px 7px',
                                  borderRadius: 9999,
                                  fontWeight: 700,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4
                                }}>
                                  ● Speaking Now
                                </span>
                              )}
                            </div>
                            <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>
                              {t.time}
                            </span>
                          </div>

                          <p style={{
                            fontSize: 13,
                            lineHeight: 1.55,
                            color: isCurrent ? '#1E3A8A' : '#334155',
                            margin: 0,
                            fontWeight: isCurrent ? 500 : 400
                          }}>
                            {t.text}
                          </p>
                        </div>

                        {/* Play Action Indicator on Right */}
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: isCurrent ? '#1468EA' : '#94A3B8',
                          flexShrink: 0,
                          background: isCurrent ? '#DBEAFE' : '#F8FAFC',
                          border: isCurrent ? '1px solid #BFDBFE' : '1px solid transparent',
                          marginTop: 2,
                          transition: 'all 150ms ease'
                        }}>
                          {isCurrent ? <Pause size={13} /> : <Play size={13} style={{ marginLeft: 1 }} />}
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Bottom Footer Bar */}
              <div style={{
                padding: '10px 20px',
                borderTop: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                background: '#FAFAFA',
                flexShrink: 0
              }}>
                <span style={{ fontSize: 12, color: '#64748B' }}>
                  Tip: Click any dialogue row to jump voice playback directly to that turn.
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* SCREEN 2: AI AGENT CONVERSATION DETAILS VIEW (Reference Screen 14 of PDF 3) */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minHeight: 0, overflow: 'hidden' }}>
          {/* Header Bar with clean '<' back chevron directly before title */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, paddingBottom: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                onClick={handleBackToTable}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  margin: 0,
                  cursor: 'pointer',
                  color: '#0F172A',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 160ms ease',
                  lineHeight: 1
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = '#1468EA';
                  e.currentTarget.style.transform = 'translateX(-3px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = '#0F172A';
                  e.currentTarget.style.transform = 'translateX(0)';
                }}
                title="Back to AI Agents Overview"
                aria-label="Back to AI Agents Overview"
              >
                <ChevronLeft size={24} strokeWidth={2.6} />
              </button>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.2px' }}>
                AI Agent Conversation Details
              </h2>
            </div>
          </div>

          {/* Top Patient Call Summary Bar - Fully Responsive Across Sidebar Open & Closed */}
          <div
            className="card"
            style={{
              padding: '10px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexShrink: 0,
              borderRadius: 14,
              overflow: 'hidden'
            }}
          >
            {/* Patient Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flexShrink: 0 }}>
              <div style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: '#EFF6FF',
                color: '#1468EA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 15,
                flexShrink: 0,
                border: '1.5px solid #BFDBFE'
              }}>
                {(selectedCall.patientName || 'UC').split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 14.5, fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {selectedCall.patientName}
                  </span>
                  {selectedCall.isNewPatient && (
                    <span className="badge badge--primary" style={{ fontSize: 9.5, padding: '1px 6px', fontWeight: 600, flexShrink: 0 }}>
                      New Patient
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span>{selectedCall.patientPhone}</span>
                  <span>•</span>
                  <span>ID: {selectedCall.patientId}</span>
                </div>
              </div>
            </div>

            {/* Subtle Vertical Divider */}
            <div style={{ width: 1, height: 28, background: '#E2E8F0', flexShrink: 0 }} />

            {/* 5 Metadata columns evenly and responsively distributed */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              flex: 1,
              minWidth: 0
            }}>
              {/* Time of Call */}
              <div style={{ minWidth: 0, flexShrink: 0 }}>
                <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>Time of Call</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                  <CalendarIcon size={13} color="#64748B" style={{ flexShrink: 0 }} />
                  <span>{selectedCall.timeOfCall}</span>
                </div>
              </div>

              {/* Call Type */}
              <div style={{ minWidth: 0, flexShrink: 0 }}>
                <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>Call Type</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                  <Mic size={13} color="#1468EA" style={{ flexShrink: 0 }} />
                  <span>{selectedCall.callType}</span>
                </div>
              </div>

              {/* Status */}
              <div style={{ minWidth: 0, flexShrink: 0 }}>
                <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>Status</div>
                <div style={{ marginTop: 2 }}>
                  <span className={`badge badge--${selectedCall.status === 'Completed' ? 'success' : 'danger'}`} style={{ padding: '2px 8px', fontSize: 10.5, whiteSpace: 'nowrap' }}>
                    ● {selectedCall.status}
                  </span>
                </div>
              </div>

              {/* Call Duration */}
              <div style={{ minWidth: 0, flexShrink: 0 }}>
                <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>Call Duration</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                  <Clock size={13} color="#64748B" style={{ flexShrink: 0 }} />
                  <span>{selectedCall.duration}</span>
                </div>
              </div>

              {/* AI Agent */}
              <div style={{ minWidth: 0, flexShrink: 0 }}>
                <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>AI Agent</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#1468EA', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                  <Sparkles size={13} color="#1468EA" style={{ flexShrink: 0 }} />
                  <span>{selectedCall.aiAgent}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main 2-Column Grid: Fills remaining height perfectly with zero gap and no cutoffs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.35fr', gap: 14, flex: 1, minHeight: 0, overflow: 'hidden' }}>
            {/* Left Column: Call Summary & Gathered Info (Fills height symmetrically without empty space at bottom) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, height: '100%', minHeight: 0, overflow: 'hidden' }}>
              {/* Call Summary Card */}
              <div className="card" style={{ padding: '12px 18px', borderRadius: 16, flexShrink: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={15} color="#8B5CF6" /> Call Summary
                </div>
                <p style={{ fontSize: 12, color: '#334155', lineHeight: 1.48, margin: 0 }}>
                  {selectedCall.callSummary}
                </p>
              </div>

              {/* Appointment Details Card - Expands gracefully */}
              <div className="card" style={{ padding: '12px 18px', borderRadius: 16, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 6, flexShrink: 0 }}>Appointment Details</div>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', flex: 1, fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span style={{ color: '#64748B' }}>Date:</span>
                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.appointmentDetails.date}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span style={{ color: '#64748B' }}>Time:</span>
                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.appointmentDetails.time}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span style={{ color: '#64748B' }}>Doctor:</span>
                    <span style={{ fontWeight: 600, color: '#1468EA' }}>{selectedCall.appointmentDetails.doctor}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span style={{ color: '#64748B' }}>Department:</span>
                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.appointmentDetails.department}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span style={{ color: '#64748B' }}>Purpose:</span>
                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.appointmentDetails.purpose}</span>
                  </div>
                </div>
              </div>

              {/* Patient Details Gathered Card - Expands gracefully to fill bottom space */}
              <div className="card" style={{ padding: '12px 18px', borderRadius: 16, flex: 1.15, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 6, flexShrink: 0 }}>Patient Details Gathered</div>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', flex: 1, fontSize: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span style={{ color: '#64748B' }}>Full Name:</span>
                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.patientDetailsGathered.fullName}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                    <span style={{ color: '#64748B' }}>Phone:</span>
                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.patientDetailsGathered.phone}</span>
                  </div>
                  {selectedCall.patientDetailsGathered.age && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                      <span style={{ color: '#64748B' }}>Age / Gender:</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.patientDetailsGathered.age} Y, {selectedCall.patientDetailsGathered.gender}</span>
                    </div>
                  )}
                  {selectedCall.patientDetailsGathered.symptoms && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                      <span style={{ color: '#64748B' }}>Symptoms:</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.patientDetailsGathered.symptoms}</span>
                    </div>
                  )}
                  {selectedCall.patientDetailsGathered.additionalNotes && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                      <span style={{ color: '#64748B' }}>Notes:</span>
                      <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedCall.patientDetailsGathered.additionalNotes}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Audio Recording Player & Call Transcript */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0, height: '100%', overflow: 'hidden' }}>
              {/* Audio Player Card with Curved Box */}
              <div className="card" style={{ padding: '10px 18px', borderRadius: 16, flexShrink: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Volume2 size={15} color="#1468EA" />
                    <span>Audio Recording</span>
                  </div>
                  <span style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>{selectedCall.duration}</span>
                </div>

                {/* Curved Box Waveform Player with Fluid Light Blue & Purple Waves on Pure White */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  background: '#FFFFFF',
                  padding: '5px 14px 5px 6px',
                  borderRadius: 9999,
                  border: playingCallId === selectedCall.id ? '1.5px solid #C084FC' : '1px solid #E2E8F0',
                  boxShadow: playingCallId === selectedCall.id ? '0 4px 18px rgba(168, 85, 247, 0.15)' : '0 1px 3px rgba(0,0,0,0.03)',
                  boxSizing: 'border-box', overflow: 'hidden',
                  transition: 'all 180ms ease'
                }}>
                  <button
                    onClick={() => handlePlayToggle(selectedCall)}
                    style={{
                      border: 'none',
                      background: playingCallId === selectedCall.id
                        ? 'linear-gradient(135deg, #A855F7 0%, #38BDF8 100%)'
                        : 'linear-gradient(135deg, #1468EA 0%, #8B5CF6 100%)',
                      color: '#fff', width: 32, height: 32, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', flexShrink: 0, transition: 'all 150ms ease',
                      boxShadow: '0 2px 8px rgba(20, 104, 234, 0.25)'
                    }}
                    title={playingCallId === selectedCall.id ? 'Pause Voice Playback' : 'Play Voice Recording Dialogue'}
                  >
                    {playingCallId === selectedCall.id ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: 2 }} />}
                  </button>

                  {/* Fluid Glowing Light Blue & Purple Waves */}
                  <div style={{ flex: 1, minWidth: 100, height: 30, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                    <FluidVoiceWave isPlaying={playingCallId === selectedCall.id} height={30} />
                  </div>

                  <span style={{ fontSize: 11.5, fontWeight: 700, color: playingCallId === selectedCall.id ? '#7C3AED' : '#64748B', fontVariantNumeric: 'tabular-nums', minWidth: 75 }}>
                    {formatSeconds(playbackSeconds)} / {selectedCall.duration}
                  </span>

                  <button
                    style={{ border: 'none', background: 'transparent', color: '#64748B', cursor: 'pointer', padding: 3 }}
                    title="Download audio recording"
                  >
                    <Download size={15} />
                  </button>
                </div>
              </div>

              {/* Call Transcript Card - Fits remaining height with zero cutoffs */}
              <div className="card" style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                padding: '12px 18px',
                borderRadius: 18,
                overflow: 'hidden'
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>Call Transcript</span>
                    <span style={{ fontSize: 10.5, background: '#EFF6FF', color: '#1468EA', padding: '1px 7px', borderRadius: 9999, fontWeight: 700 }}>
                      {selectedCall.transcript.length} turns
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: '#64748B' }}>
                      Click dialogue to play
                    </span>
                    <button
                      onClick={() => setShowFullTranscript(true)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        background: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        color: '#1468EA',
                        padding: '4px 10px',
                        borderRadius: 8,
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 150ms ease'
                      }}
                      title="Open full screen transcript"
                    >
                      <Maximize2 size={12} />
                      <span>Full Screen</span>
                    </button>
                  </div>
                </div>

                {/* Internal Scrollable Transcript Container */}
                <div
                  ref={transcriptContainerRef}
                  className="ai-transcript-scroll"
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    padding: '4px 8px 24px 6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    scrollBehavior: 'smooth'
                  }}
                >
                  {selectedCall.transcript.map((t, idx) => {
                    const isCurrent = playingCallId === selectedCall.id && activeTranscriptIndex === idx;
                    const isAI = t.speaker === 'AI Agent' || t.speaker.toLowerCase().includes('agent');

                    return (
                      <div
                        key={idx}
                        ref={isCurrent ? activeTranscriptItemRef : null}
                        onClick={() => handlePlayFromStep(selectedCall, idx)}
                        className={`ai-transcript-item ${isCurrent ? 'active-speaking' : ''}`}
                        title={isCurrent ? 'Click to pause' : `Click to play from ${t.speaker}'s dialogue`}
                        style={{
                          display: 'flex', gap: 10,
                          padding: '11px 16px',
                          borderRadius: 18,
                          background: isCurrent ? '#EFF6FF' : isAI ? '#F8FAFC' : '#FFFFFF',
                          border: isCurrent ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                          borderLeft: isCurrent ? '4px solid #1468EA' : isAI ? '3px solid #BFDBFE' : '1px solid #E2E8F0',
                          boxShadow: isCurrent ? '0 4px 14px rgba(20, 104, 234, 0.12)' : '0 1px 2px rgba(0,0,0,0.02)',
                          cursor: 'pointer',
                          alignItems: 'flex-start',
                          boxSizing: 'border-box',
                          width: '100%'
                        }}
                      >
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%',
                          background: isAI ? '#1468EA' : '#475569',
                          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 11, fontWeight: 700,
                          marginTop: 1
                        }}>
                          {isAI ? <Sparkles size={14} /> : <User size={14} />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontSize: 12, fontWeight: 700, color: isCurrent ? '#1468EA' : '#0F172A' }}>{t.speaker}</span>
                              {isCurrent && (
                                <span style={{ fontSize: 9.5, fontWeight: 700, color: '#7C3AED', display: 'flex', alignItems: 'center', gap: 3, background: '#F5F3FF', padding: '1px 6px', borderRadius: 9999 }}>
                                  <Volume2 size={11} color="#7C3AED" /> Speaking now...
                                </span>
                              )}
                            </div>
                            <span style={{ fontSize: 10, color: '#94A3B8' }}>{t.time}</span>
                          </div>
                          <p style={{ fontSize: 12, color: '#1E293B', margin: 0, lineHeight: 1.45, wordBreak: 'break-word' }}>{t.text}</p>
                        </div>
                        <div style={{
                          width: 26, height: 26, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: isCurrent ? '#1468EA' : '#64748B',
                          flexShrink: 0,
                          background: isCurrent ? '#DBEAFE' : '#F1F5F9',
                          border: isCurrent ? '1px solid #BFDBFE' : '1px solid transparent',
                          marginTop: 1,
                          transition: 'all 150ms ease'
                        }}>
                          {isCurrent ? <Pause size={12} /> : <Play size={12} style={{ marginLeft: 1 }} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
        )
      ) : (
        /* SCREEN 1: TELEPHONIC AI APPOINTMENTS TABLE VIEW (Reference Screen 13 of PDF 3) */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: 0 }}>Telephonic AI Appointments</h1>
              <p style={{ fontSize: 12, color: '#64748B', marginTop: 2, marginBottom: 0 }}>
                Appointments booked by AI voice agent via phone calls
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Stat Pill in Single Horizontal Line */}
              <div style={{
                background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 20,
                padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 8,
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
              }}>
                <Sparkles size={16} color="#1468EA" />
                <span style={{ fontSize: 12.5, color: '#64748B', fontWeight: 600 }}>Total AI Appointments:</span>
                <span style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>{displayCalls.length}</span>
              </div>

              {/* Interactive Date Calendar Dropdown */}
              <div style={{ position: 'relative' }} ref={datePickerRef}>
                <button
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  style={{
                    background: selectedDate ? '#EFF6FF' : '#FFFFFF',
                    border: showDatePicker ? '1.5px solid #1468EA' : selectedDate ? '1.5px solid #BFDBFE' : '1px solid #E2E8F0',
                    borderRadius: 20,
                    padding: '6px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: selectedDate ? '#1468EA' : '#334155',
                    cursor: 'pointer',
                    boxShadow: showDatePicker ? '0 0 0 3px rgba(20, 104, 234, 0.12)' : '0 1px 3px rgba(0,0,0,0.04)',
                    transition: 'all 160ms ease'
                  }}
                  title="Select date to filter AI appointments"
                >
                  <CalendarIcon size={14} color={selectedDate ? '#1468EA' : '#64748B'} />
                  <span>{formatButtonLabel(selectedDate)}</span>
                  <ChevronDown
                    size={14}
                    color={selectedDate ? '#1468EA' : '#64748B'}
                    style={{
                      transform: showDatePicker ? 'rotate(180deg)' : 'none',
                      transition: 'transform 200ms ease'
                    }}
                  />
                </button>

                {/* Functional Interactive Calendar Dropdown */}
                {showDatePicker && (() => {
                  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
                  const daysInCurrentMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
                  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();
                  const today = new Date();

                  const prevMonthCells = Array.from({ length: firstDayOfWeek }, (_, i) => ({
                    day: daysInPrevMonth - firstDayOfWeek + 1 + i,
                    isCurrentMonth: false,
                    isPrev: true
                  }));

                  const currentMonthCells = Array.from({ length: daysInCurrentMonth }, (_, i) => {
                    const day = i + 1;
                    const isToday =
                      day === today.getDate() &&
                      viewMonth === today.getMonth() &&
                      viewYear === today.getFullYear();
                    const isSelected =
                      selectedDate &&
                      day === selectedDate.getDate() &&
                      viewMonth === selectedDate.getMonth() &&
                      viewYear === selectedDate.getFullYear();
                    return { day, isCurrentMonth: true, isToday, isSelected };
                  });

                  const totalCells = prevMonthCells.length + currentMonthCells.length;
                  const remainingCells = (7 - (totalCells % 7)) % 7;
                  const nextMonthCells = Array.from({ length: remainingCells }, (_, i) => ({
                    day: i + 1,
                    isCurrentMonth: false,
                    isNext: true
                  }));

                  const allCells = [...prevMonthCells, ...currentMonthCells, ...nextMonthCells];

                  return (
                    <div style={{
                      position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                      background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16,
                      boxShadow: '0 20px 48px -6px rgba(15, 23, 42, 0.18), 0 0 1px rgba(15, 23, 42, 0.1)',
                      padding: '16px 18px', zIndex: 9999,
                      width: 300, boxSizing: 'border-box',
                      transformOrigin: 'top right',
                      animation: 'calendarDropdownOpen 0.25s cubic-bezier(0.16, 1, 0.3, 1) both'
                    }}>
                      {/* Header: Month & Year Switcher Controls */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <button
                          type="button"
                          onClick={handlePrevMonth}
                          style={{
                            width: 30, height: 30, borderRadius: '50%', border: 'none',
                            background: 'transparent', color: '#64748B', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', cursor: 'pointer', transition: 'all 140ms ease'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#1468EA'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                          aria-label="Previous month"
                        >
                          <ChevronLeft size={16} />
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                            <select
                              value={viewMonth}
                              onChange={(e) => setViewMonth(Number(e.target.value))}
                              style={{
                                appearance: 'none',
                                WebkitAppearance: 'none',
                                MozAppearance: 'none',
                                background: 'transparent',
                                border: 'none',
                                padding: '4px 18px 4px 6px',
                                fontSize: 14,
                                fontWeight: 800,
                                color: '#0F172A',
                                cursor: 'pointer',
                                outline: 'none',
                                letterSpacing: '-0.2px'
                              }}
                            >
                              {monthNames.map((m, idx) => (
                                <option key={m} value={idx}>{m}</option>
                              ))}
                            </select>
                            <ChevronDown size={12} color="#64748B" style={{ position: 'absolute', right: 2, pointerEvents: 'none' }} />
                          </div>

                          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                            <select
                              value={viewYear}
                              onChange={(e) => setViewYear(Number(e.target.value))}
                              style={{
                                appearance: 'none',
                                WebkitAppearance: 'none',
                                MozAppearance: 'none',
                                background: 'transparent',
                                border: 'none',
                                padding: '4px 18px 4px 6px',
                                fontSize: 14,
                                fontWeight: 800,
                                color: '#0F172A',
                                cursor: 'pointer',
                                outline: 'none',
                                letterSpacing: '-0.2px'
                              }}
                            >
                              {yearList.map((y) => (
                                <option key={y} value={y}>{y}</option>
                              ))}
                            </select>
                            <ChevronDown size={12} color="#64748B" style={{ position: 'absolute', right: 2, pointerEvents: 'none' }} />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleNextMonth}
                          style={{
                            width: 30, height: 30, borderRadius: '50%', border: 'none',
                            background: 'transparent', color: '#64748B', display: 'flex', alignItems: 'center',
                            justifyContent: 'center', cursor: 'pointer', transition: 'all 140ms ease'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = '#F1F5F9'; e.currentTarget.style.color = '#1468EA'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}
                          aria-label="Next month"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>

                      {/* Weekday Row */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 6, textAlign: 'center' }}>
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                          <div key={d} style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', padding: '4px 0' }}>
                            {d}
                          </div>
                        ))}
                      </div>

                      {/* Days Grid */}
                      <div
                        key={`${viewYear}-${viewMonth}`}
                        style={{
                          display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3, textAlign: 'center',
                          animation: 'calendarGridFadeIn 0.22s ease'
                        }}
                      >
                        {allCells.map((cell, idx) => {
                          if (!cell.isCurrentMonth) {
                            return (
                              <div
                                key={`other-${idx}`}
                                className="calendar-day-btn"
                                onClick={() => {
                                  if (cell.isPrev) {
                                    const prevM = viewMonth === 0 ? 11 : viewMonth - 1;
                                    const prevY = viewMonth === 0 ? viewYear - 1 : viewYear;
                                    handleSelectDay(cell.day, prevM, prevY);
                                  } else {
                                    const nextM = viewMonth === 11 ? 0 : viewMonth + 1;
                                    const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;
                                    handleSelectDay(cell.day, nextM, nextY);
                                  }
                                }}
                                style={{
                                  height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  fontSize: 12, color: '#CBD5E1', cursor: 'pointer', borderRadius: 7
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                              >
                                {cell.day}
                              </div>
                            );
                          }

                          return (
                            <button
                              key={`cur-${cell.day}`}
                              type="button"
                              className="calendar-day-btn"
                              onClick={() => handleSelectDay(cell.day)}
                              style={{
                                height: 30, width: 30, margin: '0 auto', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', fontSize: 12.5,
                                fontWeight: cell.isSelected || cell.isToday ? 700 : 500,
                                borderRadius: 7, border: cell.isSelected ? 'none' : cell.isToday ? '1.5px solid #1468EA' : 'none',
                                background: cell.isSelected ? '#1468EA' : cell.isToday ? '#EFF6FF' : 'transparent',
                                color: cell.isSelected ? '#FFFFFF' : cell.isToday ? '#1468EA' : '#1E293B',
                                cursor: 'pointer', padding: 0,
                                boxShadow: cell.isSelected ? '0 2px 8px rgba(20, 104, 234, 0.35)' : 'none',
                                transform: cell.isSelected ? 'scale(1.04)' : 'none',
                                transition: 'all 120ms ease'
                              }}
                              onMouseEnter={e => {
                                if (!cell.isSelected) e.currentTarget.style.background = '#F1F5F9';
                              }}
                              onMouseLeave={e => {
                                if (!cell.isSelected) {
                                  e.currentTarget.style.background = cell.isToday ? '#EFF6FF' : 'transparent';
                                }
                              }}
                            >
                              {cell.day}
                            </button>
                          );
                        })}
                      </div>

                      {/* Footer: Quick Jump Actions */}
                      <div style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        marginTop: 12, paddingTop: 10, borderTop: '1px solid #F1F5F9'
                      }}>
                        <button
                          type="button"
                          onClick={handleSelectAllDates}
                          style={{
                            border: 'none', background: !selectedDate ? '#EFF6FF' : 'transparent',
                            color: !selectedDate ? '#1468EA' : '#64748B',
                            fontSize: 11.5, fontWeight: 700, padding: '4px 10px', borderRadius: 6,
                            cursor: 'pointer', transition: 'all 140ms ease'
                          }}
                          onMouseEnter={e => { if (selectedDate) e.currentTarget.style.color = '#1468EA'; }}
                          onMouseLeave={e => { if (selectedDate) e.currentTarget.style.color = '#64748B'; }}
                        >
                          All Dates
                        </button>
                        <button
                          type="button"
                          onClick={handleGoToToday}
                          style={{
                            border: 'none', background: '#EFF6FF', color: '#1468EA',
                            fontSize: 11.5, fontWeight: 700, padding: '4px 10px', borderRadius: 6,
                            cursor: 'pointer', transition: 'background 140ms ease'
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = '#DBEAFE'}
                          onMouseLeave={e => e.currentTarget.style.background = '#EFF6FF'}
                        >
                          Today
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Table Card */}
          <div className="card">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>TIME OF CALL</th>
                    <th>PATIENT</th>
                    <th>CALL TYPE</th>
                    <th>STATUS</th>
                    <th>RECORDING</th>
                    <th style={{ textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {displayCalls.map(call => {
                    const isRowPlaying = playingCallId === call.id;

                    return (
                      <tr key={call.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 0' }}>
                            <div style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              background: '#EFF6FF',
                              border: '1px solid #BFDBFE',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}>
                              <Mic size={15} color="#1468EA" />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                              <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13, letterSpacing: '0.2px' }}>
                                {String(call.timeOfCall || '').split(' ').slice(0, 3).join(' ') || '—'}
                              </div>
                              <div style={{ fontSize: 11.5, color: '#64748B', fontWeight: 500 }}>
                                {String(call.timeOfCall || '').split(' ').slice(3).join(' ') || ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 36, height: 36, borderRadius: '50%',
                              background: '#EFF6FF',
                              color: '#1468EA',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13
                            }}>
                              {call.patientName.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{call.patientName}</div>
                              <div style={{ fontSize: 11.5, color: '#64748B' }}>{call.patientPhone}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>{call.callType}</span>
                        </td>
                        <td>
                          <span className={`badge badge--${call.status === 'Completed' ? 'success' : 'danger'}`}>
                            ● {call.status}
                          </span>
                        </td>
                        <td>
                          {/* Audio Waveform Player Curved Box with Fluid Light Blue & Purple Mixing Waves on Pure White */}
                          <div style={{
                            display: 'inline-flex', alignItems: 'center', gap: 8,
                            background: '#FFFFFF',
                            border: isRowPlaying ? '1.5px solid #C084FC' : '1px solid #E2E8F0',
                            borderRadius: 9999, padding: '3px 12px 3px 5px',
                            height: 34, boxSizing: 'border-box', overflow: 'hidden',
                            boxShadow: isRowPlaying ? '0 2px 10px rgba(168, 85, 247, 0.12)' : '0 1px 3px rgba(0,0,0,0.02)',
                            transition: 'all 160ms ease'
                          }}>
                            <button
                              onClick={() => handlePlayToggle(call)}
                              style={{
                                border: 'none',
                                background: isRowPlaying
                                  ? 'linear-gradient(135deg, #A855F7 0%, #38BDF8 100%)'
                                  : 'linear-gradient(135deg, #1468EA 0%, #8B5CF6 100%)',
                                color: '#fff', width: 26, height: 26, borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', transition: 'all 150ms ease', flexShrink: 0,
                                boxShadow: '0 1px 4px rgba(20, 104, 234, 0.2)'
                              }}
                              title={isRowPlaying ? 'Pause Voice Recording' : 'Play Voice Recording'}
                            >
                              {isRowPlaying ? <Pause size={12} /> : <Play size={12} style={{ marginLeft: 1.5 }} />}
                            </button>

                            {/* Fluid Glowing Light Blue & Purple Waves */}
                            <div style={{ width: 95, height: 24, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                              <FluidVoiceWave isPlaying={isRowPlaying} height={24} width={95} />
                            </div>

                            <span style={{ fontSize: 11.5, fontWeight: 700, color: isRowPlaying ? '#7C3AED' : '#64748B', fontVariantNumeric: 'tabular-nums', minWidth: 34 }}>
                              {isRowPlaying ? formatSeconds(playbackSeconds) : call.duration}
                            </span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            onClick={() => {
                              activeCallIdRef.current = null;
                              if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                                window.speechSynthesis.cancel();
                              }
                              setPlayingCallId(null);
                              setActiveTranscriptIndex(-1);
                              setSelectedCall(call);
                            }}
                            style={{ border: '1px solid #BFDBFE', background: '#EFF6FF', color: '#1468EA', padding: '5px 14px', borderRadius: 9999, cursor: 'pointer', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5, transition: 'all 150ms ease' }}
                          >
                            <Eye size={13} /> View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {displayCalls.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '40px 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{ fontSize: 16, fontWeight: 700, color: '#475569', margin: 0 }}>
                            No AI Appointments Found
                          </div>
                          <div style={{ fontSize: 12.5, color: '#94A3B8', marginTop: 4, fontWeight: 500 }}>
                            There are no telephonic AI appointments recorded for this date
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
