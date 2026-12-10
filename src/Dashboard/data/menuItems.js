import { 
    Users, Calendar, DollarSign, Heart, Mail, 
    Settings, Home, Clock, Info, FileText, Camera,
    BookOpen, MapPin, Globe
  } from 'lucide-react';
  
  export const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'homepage', label: 'Homepage', icon: Globe },
    { id: 'mass-schedule', label: 'Mass Schedule', icon: Clock },
    { id: 'about-us', label: 'About Us', icon: Info },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'liturgical', label: 'Liturgical Calendar', icon: BookOpen },
    { id: 'gallery', label: 'Photo Gallery', icon: Camera },
    { id: 'prayer-requests', label: 'Prayer Requests', icon: Heart },
    { id: 'post', label: 'Blog Posts', icon: FileText },
    { id: 'donation', label: 'Donation Page', icon: DollarSign },
    { id: 'groups', label: 'Parish Societies', icon: Users },
    { id: 'footer', label: 'Footer', icon: Mail },
    { id: 'contact', label: 'Contact Info', icon: MapPin },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];
