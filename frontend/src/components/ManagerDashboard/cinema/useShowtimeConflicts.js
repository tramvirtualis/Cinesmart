import { useEffect, useMemo } from 'react';

export default function useShowtimeConflicts({ movies, showShowtimeModal, selectedRoom, showtimeForm, setShowtimeConflict, editingShowtime }) {
  // Showtime management
  const computeEndTime = (date, startTime, movieId) => {
    const movie = movies.find(m => m.movieId === Number(movieId));
    const duration = movie ? movie.duration : 0;
    if (!duration || !startTime) return '';
    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(start.getTime() + duration * 60000 + 15 * 60000); // +15 phút buffer
    return end.toTimeString().slice(0,5);
  };

  const hasOverlap = (list, date, startTime, endTime, editingId) => {
    if (!startTime || !endTime) return false;
    const s = new Date(`${date}T${startTime}:00`).getTime();
    const e = new Date(`${date}T${endTime}:00`).getTime();
    const conflicts = (list || []).filter(st => {
      if (editingId && st.showtimeId === editingId) return false;
      if (st.date !== date) return false;
      if (!st.startTime || !st.endTime) return false;
      const ss = new Date(`${st.date}T${st.startTime}:00`).getTime();
      const ee = new Date(`${st.date}T${st.endTime}:00`).getTime();
      return Math.max(s, ss) < Math.min(e, ee);
    });
    return conflicts;
  };


  // Real-time conflict checking
  useEffect(() => {
    if (!showShowtimeModal || !selectedRoom || !showtimeForm.date || !showtimeForm.startTime || !showtimeForm.movieId) {
      setShowtimeConflict(null);
      return;
    }

    const endTime = computeEndTime(showtimeForm.date, showtimeForm.startTime, showtimeForm.movieId);
    if (!endTime) {
      setShowtimeConflict(null);
      return;
    }

    const conflicts = hasOverlap(
      selectedRoom.showtimes || [],
      showtimeForm.date,
      showtimeForm.startTime,
      endTime,
      editingShowtime?.showtimeId
    );

    if (conflicts && conflicts.length > 0) {
      const conflictShowtime = conflicts[0];
      const conflictMovie = movies.find(m => m.movieId === conflictShowtime.movieId);
      setShowtimeConflict({
        message: `⚠️ Trùng với lịch chiếu: ${conflictMovie?.title || 'Phim khác'} (${conflictShowtime.startTime} - ${conflictShowtime.endTime})`,
        conflicts
      });
    } else {
      setShowtimeConflict(null);
    }
  }, [showtimeForm.date, showtimeForm.startTime, showtimeForm.movieId, showShowtimeModal, selectedRoom, editingShowtime, movies]);

  // Group showtimes by date for timeline view
  const showtimesByDate = useMemo(() => {
    if (!selectedRoom?.showtimes) return {};
    const grouped = {};
    (selectedRoom.showtimes || []).forEach(st => {
      if (!grouped[st.date]) {
        grouped[st.date] = [];
      }
      grouped[st.date].push(st);
    });
    // Sort each date's showtimes by start time
    Object.keys(grouped).forEach(date => {
      grouped[date].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return grouped;
  }, [selectedRoom?.showtimes]);


  return {
    showtimesByDate,
  };
}
