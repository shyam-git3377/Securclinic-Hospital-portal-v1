import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon, Filter, CheckCircle2, Clock, XCircle,
  TrendingUp, ChevronDown, ChevronLeft, ChevronRight, Check, RotateCcw,
  Sparkles, ArrowUpRight, BarChart2, Layers, RefreshCw
} from 'lucide-react';

// Department color map
const DEPT_COLORS = {
  'Cardiology': '#1468EA',
  'General Medicine': '#6366F1',
  'Dermatology': '#8B5CF6',
  'Orthopedics': '#A855F7',
  'Others': '#C084FC'
};

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const shortMonthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const yearList = [2024, 2025, 2026, 2027];

// Hook for counting up numbers smoothly
function useCountUp(target, duration = 650, animKey) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    let animId = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const p = Math.min(elapsed / duration, 1);
      // easeOutCubic curve
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * target));

      if (p < 1) {
        animId = requestAnimationFrame(step);
      }
    };

    animId = requestAnimationFrame(step);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [target, duration, animKey]);

  return count;
}

// Hook for sweeping progress (0 to 1) for the circle graph (donut)
function useDonutProgress(duration = 850, animKey) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let startTime = null;
    let animId = null;
    setProgress(0);

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const p = Math.min(elapsed / duration, 1);
      // easeOutQuart curve for rich deceleration
      const eased = 1 - Math.pow(1 - p, 4);
      setProgress(eased);

      if (p < 1) {
        animId = requestAnimationFrame(step);
      }
    };

    animId = requestAnimationFrame(step);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [duration, animKey]);

  return progress;
}

// Generate dynamic SVG chart coordinates and paths
function generateChartPaths(data, width = 320, height = 160) {
  if (!data || data.length === 0) return { areaPath: '', linePath: '', points: [], maxVal: 100 };

  const maxVal = Math.max(...data.map(d => d.val), 10);
  const minVal = 0;
  const paddingX = 14;
  const paddingYTop = 22;
  const paddingYBottom = 22;
  const availableWidth = width - (paddingX * 2);
  const availableHeight = height - paddingYTop - paddingYBottom;

  const points = data.map((d, idx) => {
    const x = paddingX + (idx / Math.max(data.length - 1, 1)) * availableWidth;
    const y = height - paddingYBottom - ((d.val - minVal) / (maxVal - minVal)) * availableHeight;
    return {
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      val: d.val,
      label: d.label || d.day || d.month || ''
    };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - 6} L ${points[0].x} ${height - 6} Z`;

  return { areaPath, linePath, points, maxVal };
}

export default function Insights() {
  // Preset options: 'today' (default) | 'yesterday' | '7days' | '30days' | 'month' | 'year' | 'custom'
  const [activePreset, setActivePreset] = useState('today');
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [activeDepartmentFilter, setActiveDepartmentFilter] = useState('All');

  // Chart sub-dropdowns state
  const [showTrendDropdown, setShowTrendDropdown] = useState(false);
  const [trendGranularity, setTrendGranularity] = useState('Today (Hourly)');
  const [showGrowthDropdown, setShowGrowthDropdown] = useState(false);
  const [growthPeriod, setGrowthPeriod] = useState('This Year');

  // Animation trigger key that updates whenever user changes dates or filters
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    setAnimKey(k => k + 1);
  }, [activePreset, selectedDate, activeDepartmentFilter, growthPeriod, trendGranularity]);

  // Calendar navigation state (defaults to current month and year)
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());

  const datePickerRef = useRef(null);
  const filterRef = useRef(null);
  const trendDropdownRef = useRef(null);
  const growthDropdownRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target)) {
        setShowDatePicker(false);
      }
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setShowFilterDropdown(false);
      }
      if (trendDropdownRef.current && !trendDropdownRef.current.contains(e.target)) {
        setShowTrendDropdown(false);
      }
      if (growthDropdownRef.current && !growthDropdownRef.current.contains(e.target)) {
        setShowGrowthDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Compute label for date range button - displays today's date prominently
  const dateRangeLabel = useMemo(() => {
    const today = new Date();
    const todayStr = `${today.getDate()} ${shortMonthNames[today.getMonth()]} ${today.getFullYear()}`;

    if (activePreset === 'custom' && selectedDate) {
      const d = selectedDate.getDate();
      const m = shortMonthNames[selectedDate.getMonth()];
      const y = selectedDate.getFullYear();
      return `${d} ${m} ${y}`;
    }
    switch (activePreset) {
      case 'today':
        return `Today, ${todayStr}`;
      case 'yesterday': {
        const yest = new Date();
        yest.setDate(yest.getDate() - 1);
        return `Yesterday, ${yest.getDate()} ${shortMonthNames[yest.getMonth()]} ${yest.getFullYear()}`;
      }
      case '7days':
        return 'Last 7 Days (12 - 18 May)';
      case '30days':
        return 'Last 30 Days';
      case 'month':
        return `This Month (${monthNames[today.getMonth()]} ${today.getFullYear()})`;
      case 'year':
        return `This Year (${today.getFullYear()})`;
      default:
        return `Today, ${todayStr}`;
    }
  }, [activePreset, selectedDate]);

  // Dynamic calculations based on active selection ("ratio operation")
  const computedData = useMemo(() => {
    let baseTotal = 256;
    let trendPoints = [
      { label: '12 May', val: 30 },
      { label: '13 May', val: 55 },
      { label: '14 May', val: 68 },
      { label: '15 May', val: 48 },
      { label: '16 May', val: 75 },
      { label: '17 May', val: 60 },
      { label: '18 May', val: 92 },
    ];

    if (activePreset === 'today') {
      baseTotal = 46;
      trendPoints = [
        { label: '09:00', val: 5 },
        { label: '11:00', val: 12 },
        { label: '13:00', val: 7 },
        { label: '15:00', val: 14 },
        { label: '17:00', val: 6 },
        { label: '19:00', val: 2 },
      ];
    } else if (activePreset === 'yesterday') {
      baseTotal = 42;
      trendPoints = [
        { label: '09:00', val: 4 },
        { label: '11:00', val: 9 },
        { label: '13:00', val: 8 },
        { label: '15:00', val: 11 },
        { label: '17:00', val: 7 },
        { label: '19:00', val: 3 },
      ];
    } else if (activePreset === '30days') {
      baseTotal = 1048;
      trendPoints = [
        { label: 'Week 1', val: 220 },
        { label: 'Week 2', val: 265 },
        { label: 'Week 3', val: 275 },
        { label: 'Week 4', val: 288 },
      ];
    } else if (activePreset === 'month') {
      baseTotal = 1120;
      trendPoints = [
        { label: '1-7 May', val: 240 },
        { label: '8-14 May', val: 275 },
        { label: '15-21 May', val: 295 },
        { label: '22-31 May', val: 310 },
      ];
    } else if (activePreset === 'year') {
      baseTotal = 12850;
      trendPoints = [
        { label: 'Jan', val: 820 },
        { label: 'Feb', val: 950 },
        { label: 'Mar', val: 1120 },
        { label: 'Apr', val: 1380 },
        { label: 'May', val: 1650 },
        { label: 'Jun', val: 1720 },
        { label: 'Jul', val: 1910 },
      ];
    } else if (activePreset === 'custom' && selectedDate) {
      const d = selectedDate.getDate();
      baseTotal = 34 + ((d * 7) % 28);
      trendPoints = [
        { label: '09:00', val: Math.max(2, Math.round(baseTotal * 0.12)) },
        { label: '11:00', val: Math.max(4, Math.round(baseTotal * 0.28)) },
        { label: '13:00', val: Math.max(3, Math.round(baseTotal * 0.16)) },
        { label: '15:00', val: Math.max(5, Math.round(baseTotal * 0.24)) },
        { label: '17:00', val: Math.max(2, Math.round(baseTotal * 0.14)) },
        { label: '19:00', val: Math.max(1, Math.round(baseTotal * 0.06)) },
      ];
    }

    // Department filter modifier
    let effectiveTotal = baseTotal;
    let deptMultiplier = 1;
    if (activeDepartmentFilter !== 'All') {
      if (activeDepartmentFilter === 'Cardiology') deptMultiplier = 0.3515;
      else if (activeDepartmentFilter === 'General Medicine') deptMultiplier = 0.25;
      else if (activeDepartmentFilter === 'Dermatology') deptMultiplier = 0.1484;
      else if (activeDepartmentFilter === 'Orthopedics') deptMultiplier = 0.1484;
      else if (activeDepartmentFilter === 'Others') deptMultiplier = 0.1015;
      effectiveTotal = Math.max(1, Math.round(baseTotal * deptMultiplier));
      trendPoints = trendPoints.map(p => ({
        ...p,
        val: Math.max(1, Math.round(p.val * deptMultiplier))
      }));
    }

    // Ratio Breakdown: Completed ~77.34%, Pending ~14.84%, Cancelled ~7.81%
    const completed = Math.round(effectiveTotal * 0.7734);
    const pending = Math.round(effectiveTotal * 0.1484);
    const cancelled = Math.max(0, effectiveTotal - completed - pending);

    // Department Breakdown summing to baseTotal
    const cardioCount = Math.round(baseTotal * 0.3515);
    const genMedCount = Math.round(baseTotal * 0.2500);
    const dermCount = Math.round(baseTotal * 0.1484);
    const orthoCount = Math.round(baseTotal * 0.1484);
    const othersCount = Math.max(0, baseTotal - (cardioCount + genMedCount + dermCount + orthoCount));

    const departments = [
      { name: 'Cardiology', count: cardioCount, color: DEPT_COLORS['Cardiology'] },
      { name: 'General Medicine', count: genMedCount, color: DEPT_COLORS['General Medicine'] },
      { name: 'Dermatology', count: dermCount, color: DEPT_COLORS['Dermatology'] },
      { name: 'Orthopedics', count: orthoCount, color: DEPT_COLORS['Orthopedics'] },
      { name: 'Others', count: othersCount, color: DEPT_COLORS['Others'] },
    ];

    return {
      total: effectiveTotal,
      rawBaseTotal: baseTotal,
      completed,
      pending,
      cancelled,
      departments,
      trendPoints
    };
  }, [activePreset, selectedDate, activeDepartmentFilter]);

  // Animated numbers for the top 4 cards
  const countTotal = useCountUp(computedData.total, 700, animKey);
  const countCompleted = useCountUp(computedData.completed, 700, animKey);
  const countPending = useCountUp(computedData.pending, 700, animKey);
  const countCancelled = useCountUp(computedData.cancelled, 700, animKey);

  // Animated progress for the Donut chart (0 to 1)
  const donutProgress = useDonutProgress(850, animKey);

  // Animated Donut Segments with sweeping progress from zero to full
  const animatedDonutSegments = useMemo(() => {
    let accumulatedOffset = 0;
    return computedData.departments.map(d => {
      const targetPct = computedData.rawBaseTotal > 0 ? (d.count / computedData.rawBaseTotal) * 100 : 0;
      const roundedPct = Math.round(targetPct);
      // As donutProgress moves from 0 to 1, the slice grows from 0% to its full percentage
      const animatedPct = Math.max(0.001, targetPct * donutProgress);
      const animatedOffset = -accumulatedOffset * donutProgress;
      const segment = {
        ...d,
        targetPercentage: roundedPct,
        animatedCount: Math.round(d.count * donutProgress),
        dashArray: `${animatedPct} 100`,
        dashOffset: animatedOffset,
        isSelected: activeDepartmentFilter === d.name
      };
      accumulatedOffset += targetPct;
      return segment;
    });
  }, [computedData.departments, computedData.rawBaseTotal, donutProgress, activeDepartmentFilter]);

  // Growth Overview data based on sub-dropdown
  const growthData = useMemo(() => {
    if (growthPeriod === 'Last 6 Months') {
      return {
        points: [
          { month: 'Dec', val: 14000 },
          { month: 'Jan', val: 16200 },
          { month: 'Feb', val: 18500 },
          { month: 'Mar', val: 20100 },
          { month: 'Apr', val: 21800 },
          { month: 'May', val: 23600, badge: '23.6K' },
        ],
        highlightBadge: '23.6K'
      };
    }
    if (growthPeriod === 'Past Year') {
      return {
        points: [
          { month: 'Q1', val: 28000 },
          { month: 'Q2', val: 42000 },
          { month: 'Q3', val: 61000 },
          { month: 'Q4', val: 84000, badge: '84K' },
        ],
        highlightBadge: '84K'
      };
    }
    // Default 'This Year'
    return {
      points: [
        { month: 'Jan', val: 5000 },
        { month: 'Feb', val: 8000 },
        { month: 'Mar', val: 12000 },
        { month: 'Apr', val: 18000 },
        { month: 'May', val: 22400, badge: '22.4K' },
        { month: 'Jun', val: 23000 },
        { month: 'Jul', val: 28000 },
      ],
      highlightBadge: '22.4K'
    };
  }, [growthPeriod]);

  // Generate SVG path for Appointment Trend
  const trendPaths = useMemo(() => {
    return generateChartPaths(computedData.trendPoints, 320, 160);
  }, [computedData.trendPoints]);

  // Generate SVG path for Growth Overview
  const growthPaths = useMemo(() => {
    return generateChartPaths(growthData.points, 320, 160);
  }, [growthData.points]);

  // Calendar navigation handlers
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
    const picked = new Date(y, m, day);
    setSelectedDate(picked);
    setActivePreset('custom');
    setShowDatePicker(false);
  };

  const handleSelectPreset = (presetKey) => {
    setActivePreset(presetKey);
    setSelectedDate(null);
    if (presetKey === 'today') {
      const now = new Date();
      setViewMonth(now.getMonth());
      setViewYear(now.getFullYear());
      setTrendGranularity('Today (Hourly)');
    } else if (presetKey === 'yesterday') {
      const yest = new Date();
      yest.setDate(yest.getDate() - 1);
      setViewMonth(yest.getMonth());
      setViewYear(yest.getFullYear());
      setTrendGranularity('Yesterday (Hourly)');
    } else if (presetKey === '7days') {
      setViewMonth(4); // May
      setViewYear(2025);
      setTrendGranularity('Last 7 Days');
    } else if (presetKey === '30days') {
      setTrendGranularity('Last 30 Days');
    } else if (presetKey === 'year') {
      setTrendGranularity('This Year');
    }
    setShowDatePicker(false);
  };

  return (
    <div className="page-content" style={{ padding: '24px 32px' }}>
      <style>{`
        @keyframes calendarDropdownOpen {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes calendarGridFadeIn {
          from { opacity: 0.3; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes drawLine {
          0% {
            stroke-dashoffset: 100;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes fadeAreaIn {
          0% {
            opacity: 0;
            transform: scaleY(0.2);
            transform-origin: bottom;
          }
          100% {
            opacity: 1;
            transform: scaleY(1);
            transform-origin: bottom;
          }
        }
        @keyframes pointPop {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          70% {
            transform: scale(1.4);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes badgePop {
          0% {
            transform: scale(0) translateY(8px);
            opacity: 0;
          }
          70% {
            transform: scale(1.18) translateY(-2px);
            opacity: 1;
          }
          100% {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
        }
        @keyframes heatmapCellIn {
          0% {
            transform: scale(0.65);
            opacity: 0.2;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .preset-pill-btn {
          transition: all 140ms ease;
          border: 1px solid #E2E8F0;
          background: #FFFFFF;
          color: #475569;
          font-weight: 600;
        }
        .preset-pill-btn:hover {
          background: #F8FAFC;
          border-color: #CBD5E1;
          color: #0F172A;
        }
        .preset-pill-btn.active {
          background: #EFF6FF;
          border-color: #1468EA;
          color: #1468EA;
          font-weight: 700;
          box-shadow: 0 1px 3px rgba(20, 104, 234, 0.12);
        }
        .insights-card-metric {
          transition: transform 180ms ease, box-shadow 180ms ease;
        }
        .insights-card-metric:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
        }
      `}</style>

      {/* Top Header Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, position: 'relative' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0F172A', margin: 0 }}>Insights Overview</h1>
          <p style={{ fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 0 }}>
            Key insights and analytics of your hospital operations
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Workable Date Range Dropdown with Interactive Calendar & Presets */}
          <div style={{ position: 'relative' }} ref={datePickerRef}>
            <button
              onClick={() => {
                setShowDatePicker(v => !v);
                setShowFilterDropdown(false);
              }}
              style={{
                background: showDatePicker ? '#EFF6FF' : '#FFFFFF',
                border: showDatePicker ? '1.5px solid #1468EA' : '1px solid #E2E8F0',
                borderRadius: 10,
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                fontWeight: 600,
                color: showDatePicker ? '#1468EA' : '#334155',
                cursor: 'pointer',
                boxShadow: showDatePicker ? '0 0 0 3px rgba(20, 104, 234, 0.12)' : '0 1px 3px rgba(0,0,0,0.03)',
                transition: 'all 160ms ease'
              }}
              title="Select date range or pick date from calendar"
            >
              <CalendarIcon size={14} color={showDatePicker ? '#1468EA' : '#64748B'} />
              <span>{dateRangeLabel}</span>
              <ChevronDown
                size={14}
                color={showDatePicker ? '#1468EA' : '#64748B'}
                style={{
                  transform: showDatePicker ? 'rotate(180deg)' : 'none',
                  transition: 'transform 200ms ease'
                }}
              />
            </button>

            {/* Interactive Calendar & Preset Dropdown Popover */}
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
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 18,
                  boxShadow: '0 20px 48px -6px rgba(15, 23, 42, 0.18), 0 0 1px rgba(15, 23, 42, 0.1)',
                  zIndex: 9999,
                  width: 520,
                  display: 'flex',
                  overflow: 'hidden',
                  transformOrigin: 'top right',
                  animation: 'calendarDropdownOpen 0.24s cubic-bezier(0.16, 1, 0.3, 1) both'
                }}>
                  {/* Left Column: Quick Range Presets */}
                  <div style={{
                    width: 175,
                    background: '#F8FAFC',
                    borderRight: '1px solid #E2E8F0',
                    padding: '14px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px', padding: '0 8px 4px 8px' }}>
                      Timeframe
                    </div>

                    {[
                      { key: 'today', label: 'Today', sub: `${new Date().getDate()} ${shortMonthNames[new Date().getMonth()]} • Current ops` },
                      { key: 'yesterday', label: 'Yesterday', sub: 'Past 24 hours' },
                      { key: '7days', label: 'Last 7 Days', sub: '12 - 18 May 2025' },
                      { key: '30days', label: 'Last 30 Days', sub: 'Rolling month' },
                      { key: 'month', label: 'This Month', sub: `${monthNames[new Date().getMonth()]} ${new Date().getFullYear()}` },
                      { key: 'year', label: 'This Year', sub: `${new Date().getFullYear()} Annual` },
                    ].map(p => {
                      const isActive = activePreset === p.key;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => handleSelectPreset(p.key)}
                          className={`preset-pill-btn ${isActive ? 'active' : ''}`}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            padding: '7px 10px',
                            borderRadius: 8,
                            textAlign: 'left',
                            cursor: 'pointer',
                            fontSize: 12.5
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            <span>{p.label}</span>
                            {isActive && <Check size={13} color="#1468EA" />}
                          </div>
                          <span style={{ fontSize: 10, color: isActive ? '#3B82F6' : '#94A3B8', marginTop: 2 }}>
                            {p.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Column: Interactive Month Calendar */}
                  <div style={{ flex: 1, padding: '16px 18px', display: 'flex', flexDirection: 'column' }}>
                    {/* Header: Month & Year Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        style={{
                          width: 28, height: 28, borderRadius: '50%', border: 'none',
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
                        <select
                          value={viewMonth}
                          onChange={e => setViewMonth(Number(e.target.value))}
                          style={{
                            border: 'none', background: 'transparent', fontSize: 13.5, fontWeight: 700, color: '#0F172A',
                            cursor: 'pointer', outline: 'none'
                          }}
                        >
                          {monthNames.map((m, idx) => (
                            <option key={m} value={idx}>{m}</option>
                          ))}
                        </select>
                        <select
                          value={viewYear}
                          onChange={e => setViewYear(Number(e.target.value))}
                          style={{
                            border: 'none', background: 'transparent', fontSize: 13.5, fontWeight: 700, color: '#0F172A',
                            cursor: 'pointer', outline: 'none'
                          }}
                        >
                          {yearList.map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextMonth}
                        style={{
                          width: 28, height: 28, borderRadius: '50%', border: 'none',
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
                      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                        <div key={d} style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', padding: '2px 0' }}>
                          {d}
                        </div>
                      ))}
                    </div>

                    {/* Days Grid */}
                    <div
                      key={`${viewYear}-${viewMonth}`}
                      style={{
                        display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, textAlign: 'center',
                        animation: 'calendarGridFadeIn 0.2s ease'
                      }}
                    >
                      {allCells.map((cell, idx) => {
                        if (!cell.isCurrentMonth) {
                          return (
                            <div
                              key={`other-${idx}`}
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
                                height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 11.5, color: '#CBD5E1', cursor: 'pointer', borderRadius: 6
                              }}
                            >
                              {cell.day}
                            </div>
                          );
                        }

                        return (
                          <button
                            key={`cur-${cell.day}`}
                            type="button"
                            onClick={() => handleSelectDay(cell.day)}
                            style={{
                              height: 28, width: 28, margin: '0 auto', display: 'flex',
                              alignItems: 'center', justifyContent: 'center', fontSize: 12,
                              fontWeight: cell.isSelected || cell.isToday ? 700 : 500,
                              borderRadius: 6,
                              border: cell.isSelected ? 'none' : cell.isToday ? '1.5px solid #1468EA' : 'none',
                              background: cell.isSelected ? '#1468EA' : cell.isToday ? '#EFF6FF' : 'transparent',
                              color: cell.isSelected ? '#FFFFFF' : cell.isToday ? '#1468EA' : '#1E293B',
                              cursor: 'pointer', padding: 0,
                              boxShadow: cell.isSelected ? '0 2px 6px rgba(20, 104, 234, 0.35)' : 'none',
                              transition: 'all 120ms ease'
                            }}
                          >
                            {cell.day}
                          </button>
                        );
                      })}
                    </div>

                    {/* Footer Actions */}
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      marginTop: 14, paddingTop: 10, borderTop: '1px solid #F1F5F9'
                    }}>
                      <button
                        type="button"
                        onClick={() => handleSelectPreset('today')}
                        style={{
                          border: 'none', background: 'none', color: '#1468EA', fontSize: 12,
                          fontWeight: 700, cursor: 'pointer', padding: '2px 4px'
                        }}
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectPreset('today')}
                        style={{
                          border: 'none', background: 'none', color: '#64748B', fontSize: 12,
                          fontWeight: 600, cursor: 'pointer', padding: '2px 4px'
                        }}
                      >
                        Reset to Today
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Workable Department Filter Dropdown */}
          <div style={{ position: 'relative' }} ref={filterRef}>
            <button
              onClick={() => {
                setShowFilterDropdown(v => !v);
                setShowDatePicker(false);
              }}
              style={{
                background: activeDepartmentFilter !== 'All' ? '#EFF6FF' : '#FFFFFF',
                border: activeDepartmentFilter !== 'All' ? '1.5px solid #1468EA' : '1px solid #E2E8F0',
                borderRadius: 10,
                padding: '8px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                fontWeight: 600,
                color: activeDepartmentFilter !== 'All' ? '#1468EA' : '#334155',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                transition: 'all 160ms ease'
              }}
            >
              <Filter size={14} color={activeDepartmentFilter !== 'All' ? '#1468EA' : '#64748B'} />
              <span>{activeDepartmentFilter !== 'All' ? activeDepartmentFilter : 'Filter'}</span>
              {activeDepartmentFilter !== 'All' && (
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#1468EA' }} />
              )}
            </button>

            {/* Filter Dropdown Popover */}
            {showFilterDropdown && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 14,
                boxShadow: '0 18px 40px -6px rgba(15, 23, 42, 0.16)',
                zIndex: 9999,
                width: 220,
                padding: '10px',
                animation: 'calendarDropdownOpen 0.2s ease both'
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', padding: '4px 8px', textTransform: 'uppercase' }}>
                  Filter by Department
                </div>
                {['All', 'Cardiology', 'General Medicine', 'Dermatology', 'Orthopedics', 'Others'].map(dept => {
                  const isSel = activeDepartmentFilter === dept;
                  return (
                    <div
                      key={dept}
                      onClick={() => {
                        setActiveDepartmentFilter(dept);
                        setShowFilterDropdown(false);
                      }}
                      style={{
                        padding: '7px 10px',
                        borderRadius: 7,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: 12.5,
                        fontWeight: isSel ? 700 : 500,
                        color: isSel ? '#1468EA' : '#334155',
                        background: isSel ? '#EFF6FF' : 'transparent',
                        cursor: 'pointer',
                        transition: 'all 120ms ease'
                      }}
                      onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = '#F8FAFC'; }}
                      onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {dept !== 'All' && (
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: DEPT_COLORS[dept] || '#94A3B8' }} />
                        )}
                        <span>{dept === 'All' ? 'All Departments' : dept}</span>
                      </div>
                      {isSel && <Check size={14} color="#1468EA" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top 4 Summary Cards — Animated Count-Up Numbers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {/* Total Appointments */}
        <div className="card insights-card-metric" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16, borderRadius: 16 }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%',
            background: 'linear-gradient(135deg, #EFF6FF 0%, #F5F3FF 100%)',
            color: '#7C3AED', border: '1px solid #DDD6FE',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <CalendarIcon size={22} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Total Appointments</div>
            <div key={`tot-${animKey}`} style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 2, letterSpacing: '-0.5px' }}>
              {countTotal.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Completed Appointments (~77% ratio) */}
        <div className="card insights-card-metric" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16, borderRadius: 16 }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%',
            background: '#F5F3FF', color: '#7C3AED',
            border: '1px solid #DDD6FE',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Completed Appointments</div>
            <div key={`comp-${animKey}`} style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 2, letterSpacing: '-0.5px' }}>
              {countCompleted.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Pending Appointments (~15% ratio) */}
        <div className="card insights-card-metric" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16, borderRadius: 16 }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%',
            background: '#FEF3C7', color: '#D97706',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <Clock size={22} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Pending Appointments</div>
            <div key={`pend-${animKey}`} style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 2, letterSpacing: '-0.5px' }}>
              {countPending.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Cancelled Appointments (~8% ratio) */}
        <div className="card insights-card-metric" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16, borderRadius: 16 }}>
          <div style={{
            width: 46, height: 46, borderRadius: '50%',
            background: '#F1F5F9', color: '#64748B',
            border: '1px solid #E2E8F0',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <XCircle size={22} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>Cancelled Appointments</div>
            <div key={`canc-${animKey}`} style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 2, letterSpacing: '-0.5px' }}>
              {countCancelled.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* 2x2 Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Chart 1: Appointment Trend with Left-to-Right Animated Line Drawing */}
        <div className="card" style={{ padding: 22, borderRadius: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <div>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>Appointment Trend</span>
              {activeDepartmentFilter !== 'All' && (
                <span style={{ fontSize: 11, color: '#1468EA', fontWeight: 600, marginLeft: 8 }}>
                  ({activeDepartmentFilter})
                </span>
              )}
            </div>

            {/* Interactive Trend Filter dropdown */}
            <div style={{ position: 'relative' }} ref={trendDropdownRef}>
              <button
                onClick={() => setShowTrendDropdown(v => !v)}
                style={{
                  border: '1px solid #DDD6FE', background: '#F5F3FF', borderRadius: 6,
                  padding: '4px 10px', fontSize: 12, color: '#7C3AED', fontWeight: 600,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
                }}
              >
                {activePreset === 'today' ? 'Today (Hourly)' : activePreset === '30days' ? 'Last 30 Days' : activePreset === 'year' ? 'This Year' : 'Last 7 Days'}
                <ChevronDown size={12} />
              </button>

              {showTrendDropdown && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
                  boxShadow: '0 10px 25px -4px rgba(15, 23, 42, 0.12)', zIndex: 50,
                  width: 140, padding: 4, animation: 'calendarDropdownOpen 0.16s ease both'
                }}>
                  {[
                    { key: 'today', label: 'Today (Hourly)' },
                    { key: '7days', label: 'Last 7 Days' },
                    { key: '30days', label: 'Last 30 Days' },
                    { key: 'year', label: 'This Year' },
                  ].map(item => (
                    <div
                      key={item.key}
                      onClick={() => {
                        handleSelectPreset(item.key);
                        setShowTrendDropdown(false);
                      }}
                      style={{
                        padding: '6px 10px', borderRadius: 6, fontSize: 11.5,
                        fontWeight: activePreset === item.key ? 700 : 500,
                        color: activePreset === item.key ? '#1468EA' : '#334155',
                        background: activePreset === item.key ? '#EFF6FF' : 'transparent',
                        cursor: 'pointer'
                      }}
                    >
                      {item.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <svg width="100%" height="160" viewBox="0 0 320 160" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="trendStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#1468EA" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
              <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.25" />
                <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Background Grid lines */}
            <line x1="0" y1="25" x2="320" y2="25" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="65" x2="320" y2="65" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="105" x2="320" y2="105" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="145" x2="320" y2="145" stroke="#F1F5F9" strokeWidth="1" />

            {/* Animated Area Gradient Fill */}
            {trendPaths.areaPath && (
              <path
                key={`trend-area-${animKey}`}
                d={trendPaths.areaPath}
                fill="url(#trendAreaGrad)"
                style={{
                  animation: 'fadeAreaIn 0.75s ease-out 0.15s both'
                }}
              />
            )}

            {/* Animated Line Drawing: Starting Point to Ending Point */}
            {trendPaths.linePath && (
              <path
                key={`trend-line-${animKey}`}
                d={trendPaths.linePath}
                fill="none"
                stroke="url(#trendStrokeGrad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="100"
                style={{
                  strokeDasharray: 100,
                  strokeDashoffset: 100,
                  animation: 'drawLine 0.85s cubic-bezier(0.2, 0.8, 0.2, 1) forwards'
                }}
              />
            )}

            {/* Data Point Circles: Sequential Pop-In Animation */}
            {trendPaths.points.map((p, i) => (
              <g key={`trend-point-${animKey}-${i}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="4"
                  fill={i === trendPaths.points.length - 1 ? '#8B5CF6' : '#1468EA'}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  style={{
                    transformOrigin: `${p.x}px ${p.y}px`,
                    animation: 'pointPop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both',
                    animationDelay: `${i * (500 / Math.max(trendPaths.points.length - 1, 1)) + 120}ms`
                  }}
                />
                {/* Value Badge on the last / peak point */}
                {i === trendPaths.points.length - 1 && (
                  <text
                    x={p.x}
                    y={p.y - 8}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#7C3AED"
                    fontWeight="800"
                    style={{
                      transformOrigin: `${p.x}px ${p.y - 8}px`,
                      animation: 'pointPop 0.35s ease-out 0.7s both'
                    }}
                  >
                    {p.val}
                  </text>
                )}
              </g>
            ))}
          </svg>

          {/* X-Axis Labels */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: '#64748B', marginTop: 10, fontWeight: 500 }}>
            {trendPaths.points.map((d, i) => (
              <span key={i}>{d.label}</span>
            ))}
          </div>
        </div>

        {/* Chart 2: Appointments by Departments — Sweeping Animation Zero to Full */}
        <div className="card" style={{ padding: 22, borderRadius: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>Appointments by Departments</span>
            <span style={{ fontSize: 11, color: '#64748B' }}>
              {computedData.rawBaseTotal} Total Bookings
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
            {/* Animated Donut Chart */}
            <div style={{ position: 'relative', width: 140, height: 140, flexShrink: 0 }}>
              <svg width="140" height="140" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
                {/* Track background */}
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="4.2"
                />
                {/* Dynamic Animated Color Segments: Growing from 0 to full */}
                {animatedDonutSegments.map((seg, i) => (
                  <path
                    key={`donut-slice-${i}`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={seg.isSelected ? '5.4' : '4.2'}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap={donutProgress > 0.95 ? 'butt' : 'round'}
                  />
                ))}
              </svg>
              {/* Centered Total Ratio — Counting Up Synchronously */}
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
                  {Math.round(computedData.rawBaseTotal * donutProgress).toLocaleString()}
                </span>
                <span style={{ fontSize: 10, color: '#7C3AED', fontWeight: 700 }}>Total</span>
              </div>
            </div>

            {/* Department Breakdown List with dynamic animated counts */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 12 }}>
              {animatedDonutSegments.map((d, i) => {
                const isFiltered = activeDepartmentFilter === d.name;
                return (
                  <div
                    key={i}
                    onClick={() => setActiveDepartmentFilter(activeDepartmentFilter === d.name ? 'All' : d.name)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '2px 6px',
                      borderRadius: 6,
                      background: isFiltered ? '#EFF6FF' : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 120ms ease'
                    }}
                    title={`Click to filter by ${d.name}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                      <span style={{ color: isFiltered ? '#1468EA' : '#475569', fontWeight: isFiltered ? 700 : 500 }}>
                        {d.name}
                      </span>
                    </div>
                    <span style={{ fontWeight: 700, color: isFiltered ? '#1468EA' : '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                      {d.animatedCount.toLocaleString()} ({d.targetPercentage}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chart 3: Appointments Heatmap with Staggered Ripple Animation */}
        <div className="card" style={{ padding: 22, borderRadius: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>Appointments Heatmap</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#64748B' }}>
              <span>Less</span>
              <span style={{ width: 10, height: 10, background: '#EFF6FF', borderRadius: 2 }} />
              <span style={{ width: 10, height: 10, background: '#BFDBFE', borderRadius: 2 }} />
              <span style={{ width: 10, height: 10, background: '#818CF8', borderRadius: 2 }} />
              <span style={{ width: 10, height: 10, background: '#7C3AED', borderRadius: 2 }} />
              <span>More</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 1fr 1fr', gap: 12, alignItems: 'center', fontSize: 11, color: '#64748B' }}>
            <div></div>
            <div style={{ textAlign: 'center', fontWeight: 600 }}>May</div>
            <div style={{ textAlign: 'center', fontWeight: 600 }}>Jun</div>
            <div style={{ textAlign: 'center', fontWeight: 600 }}>Jul</div>

            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, di) => (
              <React.Fragment key={day}>
                <div style={{ fontWeight: 600 }}>{day}</div>
                {[0, 1, 2].map(m => (
                  <div key={m} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 3 }}>
                    {[1, 2, 3, 4, 5].map(k => {
                      const seed = (di * 3 + m * 5 + k * 7) % 10;
                      const opacity = seed > 7 ? 3 : seed > 4 ? 2 : seed > 2 ? 1 : 0;
                      const bg = opacity === 3 ? '#7C3AED' : opacity === 2 ? '#818CF8' : opacity === 1 ? '#BFDBFE' : '#EFF6FF';
                      return (
                        <div
                          key={`cell-${animKey}-${di}-${m}-${k}`}
                          title={`${day}, Week ${k}: ${opacity * 12 + 8} bookings`}
                          style={{
                            height: 14,
                            borderRadius: 3,
                            background: bg,
                            animation: 'heatmapCellIn 0.3s ease both',
                            animationDelay: `${(di * 5 + k) * 14}ms`
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Chart 4: Growth Overview with Start-to-End Line Animation */}
        <div className="card" style={{ padding: 22, borderRadius: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>Growth Overview</span>

            {/* Workable Growth Period Dropdown */}
            <div style={{ position: 'relative' }} ref={growthDropdownRef}>
              <button
                onClick={() => setShowGrowthDropdown(v => !v)}
                style={{
                  border: '1px solid #DDD6FE', background: '#F5F3FF', borderRadius: 6,
                  padding: '4px 10px', fontSize: 12, color: '#7C3AED', fontWeight: 600,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
                }}
              >
                {growthPeriod} <ChevronDown size={12} />
              </button>

              {showGrowthDropdown && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                  background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8,
                  boxShadow: '0 10px 25px -4px rgba(15, 23, 42, 0.12)', zIndex: 50,
                  width: 130, padding: 4, animation: 'calendarDropdownOpen 0.16s ease both'
                }}>
                  {['This Year', 'Last 6 Months', 'Past Year'].map(item => (
                    <div
                      key={item}
                      onClick={() => {
                        setGrowthPeriod(item);
                        setShowGrowthDropdown(false);
                      }}
                      style={{
                        padding: '6px 10px', borderRadius: 6, fontSize: 11.5,
                        fontWeight: growthPeriod === item ? 700 : 500,
                        color: growthPeriod === item ? '#1468EA' : '#334155',
                        background: growthPeriod === item ? '#EFF6FF' : 'transparent',
                        cursor: 'pointer'
                      }}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <svg width="100%" height="160" viewBox="0 0 320 160" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="growthAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.25" />
                <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="growthStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1468EA" />
                <stop offset="60%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line x1="0" y1="30" x2="320" y2="30" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="70" x2="320" y2="70" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="110" x2="320" y2="110" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="145" x2="320" y2="145" stroke="#F1F5F9" strokeWidth="1" />

            {/* Area Fill */}
            {growthPaths.areaPath && (
              <path
                key={`growth-area-${animKey}`}
                d={growthPaths.areaPath}
                fill="url(#growthAreaGrad)"
                style={{
                  animation: 'fadeAreaIn 0.8s ease-out 0.15s both'
                }}
              />
            )}

            {/* Line with Start-to-End Drawing Animation */}
            {growthPaths.linePath && (
              <path
                key={`growth-line-${animKey}`}
                d={growthPaths.linePath}
                fill="none"
                stroke="url(#growthStrokeGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="100"
                style={{
                  strokeDasharray: 100,
                  strokeDashoffset: 100,
                  animation: 'drawLine 0.95s cubic-bezier(0.2, 0.8, 0.2, 1) forwards'
                }}
              />
            )}

            {/* Dots */}
            {growthPaths.points.map((p, i) => (
              <circle
                key={`growth-dot-${animKey}-${i}`}
                cx={p.x}
                cy={p.y}
                r="4"
                fill={i >= growthPaths.points.length - 2 ? '#8B5CF6' : '#1468EA'}
                stroke="#FFFFFF"
                strokeWidth="2"
                style={{
                  transformOrigin: `${p.x}px ${p.y}px`,
                  animation: 'pointPop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both',
                  animationDelay: `${i * (500 / Math.max(growthPaths.points.length - 1, 1)) + 120}ms`
                }}
              />
            ))}

            {/* Highlighted Badge at Peak with Bounce In */}
            {growthPaths.points.length > 0 && (() => {
              const peakIdx = Math.min(4, growthPaths.points.length - 1);
              const p = growthPaths.points[peakIdx];
              return (
                <g
                  key={`growth-badge-${animKey}`}
                  style={{
                    transformOrigin: `${p.x}px ${p.y - 15}px`,
                    animation: 'badgePop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 0.6s both'
                  }}
                >
                  <rect
                    x={p.x - 22}
                    y={p.y - 24}
                    width="44"
                    height="18"
                    rx="5"
                    fill="#FFFFFF"
                    stroke="#DDD6FE"
                    boxShadow="0 2px 6px rgba(0,0,0,0.08)"
                  />
                  <text
                    x={p.x}
                    y={p.y - 12}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#7C3AED"
                    fontWeight="800"
                  >
                    {growthData.highlightBadge}
                  </text>
                </g>
              );
            })()}
          </svg>

          {/* Month Labels */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: '#64748B', marginTop: 10, fontWeight: 500 }}>
            {growthPaths.points.map((d, i) => (
              <span key={i}>{d.label}</span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
