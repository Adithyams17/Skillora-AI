import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowUpRight, Sparkles } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDate, formatPrice } from '../../utils/constants';

const DIFFICULTY_VARIANT = {
  Beginner: 'emerald',
  Intermediate: 'cyan',
  Advanced: 'purple',
};

export default function EventCard({ event, matchPercentage }) {
  const isFull = event.availableSeats <= 0;
  const seatPercent =
    event.capacity > 0 ? Math.round((event.availableSeats / event.capacity) * 100) : 0;

  return (
    <div className="glass-card-hover group flex flex-col overflow-hidden">
      <div className="relative h-44 w-full overflow-hidden bg-[#161F36]">
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#7C5CFC]/25 to-[#22D3EE]/15">
            <Sparkles className="h-10 w-10 text-[#22D3EE]/70" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/30 to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="purple">{event.category}</Badge>
          {matchPercentage !== undefined && (
            <Badge variant="cyan">{matchPercentage}% Match</Badge>
          )}
        </div>

        <div className="absolute right-3 top-3">
          <Badge variant={event.price > 0 ? 'amber' : 'emerald'}>
            {formatPrice(event.price)}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-2">
          <Badge variant={DIFFICULTY_VARIANT[event.difficulty] || 'slate'}>
            {event.difficulty}
          </Badge>
          <Badge variant="slate">{event.mode}</Badge>
        </div>

        <h3 className="line-clamp-2 font-display text-base font-bold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
          {event.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]">
          {event.description}
        </p>

        {event.requiredSkills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {event.requiredSkills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#94A3B8]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4 space-y-2 border-t border-white/[0.06] text-xs text-[#94A3B8]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#7C5CFC]" />
              {formatDate(event.date)} • {event.startTime}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                isFull ? 'text-rose-400' : seatPercent <= 20 ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              {isFull ? 'Full' : `${event.availableSeats} / ${event.capacity} seats`}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
              <span className="truncate">{event.location}</span>
            </span>

            <Link
              to={`/events/${event._id}`}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#22D3EE] hover:text-white transition-colors"
            >
              Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
