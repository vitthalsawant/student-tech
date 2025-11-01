import { useState, useEffect } from "react";
import { Calendar, MapPin, Plus, Filter } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [cityFilter, setCityFilter] = useState("");
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    city: "",
    venue: "",
    description: "",
    registration_link: ""
  });

  useEffect(() => {
    fetchEvents();
  }, [cityFilter]);

  const fetchEvents = async () => {
    try {
      const url = cityFilter ? `${API}/events?city=${cityFilter}` : `${API}/events`;
      const response = await axios.get(url);
      setEvents(response.data);
    } catch (error) {
      console.error("Fetch events error:", error);
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/events`, newEvent);
      setEvents([response.data, ...events]);
      setShowCreateDialog(false);
      setNewEvent({
        title: "",
        date: "",
        city: "",
        venue: "",
        description: "",
        registration_link: ""
      });
      toast.success("Event created successfully!");
    } catch (error) {
      console.error("Create event error:", error);
      toast.error("Failed to create event");
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div>
              <h1 
                className="text-4xl sm:text-5xl font-bold mb-2"
                style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              >
                Tech Events
              </h1>
              <p className="text-base sm:text-lg text-gray-300">
                Discover hackathons, meetups, and webinars
              </p>
            </div>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <button data-testid="create-event-btn" className="btn btn-primary flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Add Event
                </button>
              </DialogTrigger>
              <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Add New Event
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateEvent} className="space-y-4 mt-4">
                  <input
                    type="text"
                    data-testid="event-title-input"
                    placeholder="Event Title"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    className="input"
                    required
                  />
                  <input
                    type="date"
                    data-testid="event-date-input"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="input"
                    required
                  />
                  <input
                    type="text"
                    data-testid="event-city-input"
                    placeholder="City"
                    value={newEvent.city}
                    onChange={(e) => setNewEvent({ ...newEvent, city: e.target.value })}
                    className="input"
                    required
                  />
                  <input
                    type="text"
                    data-testid="event-venue-input"
                    placeholder="Venue"
                    value={newEvent.venue}
                    onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                    className="input"
                    required
                  />
                  <textarea
                    data-testid="event-description-input"
                    placeholder="Event Description"
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                    className="textarea"
                    rows={5}
                    required
                  />
                  <input
                    type="url"
                    data-testid="event-link-input"
                    placeholder="Registration Link (optional)"
                    value={newEvent.registration_link}
                    onChange={(e) => setNewEvent({ ...newEvent, registration_link: e.target.value })}
                    className="input"
                  />
                  <button type="submit" data-testid="submit-event-btn" className="btn btn-primary w-full">
                    Add Event
                  </button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* City Filter */}
          <div className="mb-8">
            <div className="relative max-w-md">
              <input
                type="text"
                data-testid="city-filter-input"
                placeholder="Filter by city..."
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="input pl-12"
              />
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
          </div>

          {/* Events List */}
          {loading ? (
            <div className="text-center py-20">
              <p className="text-gray-400">Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400">No events found. Be the first to add one!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((event, index) => (
                <EventCard key={event.id} event={event} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function EventCard({ event, index }) {
  return (
    <div data-testid={`event-card-${index}`} className="card">
      <h3 className="text-xl font-bold mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
        {event.title}
      </h3>
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Calendar className="w-4 h-4" />
          <span>{new Date(event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <MapPin className="w-4 h-4" />
          <span>{event.city} • {event.venue}</span>
        </div>
      </div>
      <p className="text-gray-300 text-sm mb-4">{event.description}</p>
      {event.registration_link && (
        <a
          href={event.registration_link}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`event-${index}-register-link`}
          className="btn btn-primary text-sm inline-block"
        >
          Register Now
        </a>
      )}
    </div>
  );
}