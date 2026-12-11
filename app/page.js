'use client';

import React, { useEffect, useState } from 'react';
import {
  Home, MapPin, UtensilsCrossed, Store, Landmark, Calendar,
  Map, Share2, User, LogOut, Search, Moon, Sun,
  ExternalLink, ArrowRight, Star, Heart, Plus, Clock, Menu, X
} from 'lucide-react';

import { destinationList, foodList, restaurantList, cultureList, categoryCards, trendingTags } from './data';

const STORAGE_KEYS = {
  ACCOUNTS: 'travel_planner_accounts_v1',
  CURRENT_EMAIL: 'travel_planner_current_email_v1',
  IS_LOGGED_IN: 'travel_planner_is_logged_in_v1',
  DARK_MODE: 'travel_planner_dark_mode_v1',
  ACTIVE_TAB: 'travel_planner_active_tab_v1'
};

const DEFAULT_TRIPS = [
  {
    id: 1,
    name: 'Chuyến đi Đà Lạt 3N2Đ',
    destination: 'Đà Lạt',
    budget: '3,500,000 VNĐ',
    startDate: '2026-10-15',
    days: [
      { day: 'Ngày 1', activities: ['Check-in khách sạn', 'Thăm Chợ Đêm Đà Lạt', 'Ăn lẩu gà lá é'] },
      { day: 'Ngày 2', activities: ['Săn mây Cầu Đất', 'Uống cà phê Túi Mơ To', 'Thăm Vườn Hoa Thành Phố'] }
    ],
    checklist: ['Thẻ Căn Cước / Đăng ký', 'Máy ảnh', 'Áo ấm / Áo khoác']
  }
];

const DEFAULT_POSTS = [
  {
    id: 1,
    author: 'Trần Minh Thư',
    avatar: 'T',
    time: 'Đã đăng 2 giờ trước',
    location: 'Đà Lạt',
    content:
      'Chuyến đi 3N2Đ săn mây Cầu Đất cực kỳ mãn nhãn. Thời tiết Đà Lạt tuần này se lạnh về đêm, ban ngày nắng vàng rất đẹp. Mọi người nhớ ghé tiệm cà phê Túi Mơ To sống ảo nhé, view đỉnh lắm ạ! ❤️',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
    likes: 128,
    comments: 24
  },
  {
    id: 2,
    author: 'Hoàng Nam',
    avatar: 'H',
    time: 'Đã đăng 1 ngày trước',
    location: 'Vịnh Hạ Long',
    content:
      'Lần đầu đi du thuyền khám phá Vịnh Hạ Long và thực sự không thất vọng chút nào. Cảnh quan kỳ vĩ, dịch vụ chuyên nghiệp. Khuyên mọi người nên chọn tour ngắm hoàng hôn trên vịnh nhé! 🌅',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
    likes: 256,
    comments: 42
  }
];

const SEED_DEMO_ACCOUNT = {
  email: 'tram592005@gmail.com',
  password: '',
  profile: {
    name: 'Nguyễn Thị Huyền Trâm',
    email: 'tram592005@gmail.com',
    phone: '0987 654 321',
    bio: 'Đam mê dịch chuyển, thích khám phá văn hóa và ẩm thực mọi miền Tổ quốc! ✈️',
    role: 'Thành viên Vàng (Gold Member)'
  },
  trips: DEFAULT_TRIPS,
  posts: DEFAULT_POSTS,
  savedItems: []
};

function createNewAccountData({ name, email, password }) {
  const cleanName = name.trim() || 'Thành viên mới';
  const cleanEmail = email.trim().toLowerCase();
  return {
    email: cleanEmail,
    password: password || '',
    profile: {
      name: cleanName,
      email: cleanEmail,
      phone: '',
      bio: 'Chào mừng bạn đến với TravelPlanner! Hãy cập nhật giới thiệu và bắt đầu hành trình của bạn.',
      role: 'Thành viên Mới (Member)'
    },
    trips: [],
    posts: [],
    savedItems: []
  };
}

function readInitialAccounts() {
  if (typeof window === 'undefined') {
    return { [SEED_DEMO_ACCOUNT.email]: SEED_DEMO_ACCOUNT };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    if (!raw) {
      return { [SEED_DEMO_ACCOUNT.email]: SEED_DEMO_ACCOUNT };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Object.keys(parsed).length === 0) {
      return { [SEED_DEMO_ACCOUNT.email]: SEED_DEMO_ACCOUNT };
    }
    return parsed;
  } catch {
    return { [SEED_DEMO_ACCOUNT.email]: SEED_DEMO_ACCOUNT };
  }
}

export default function TravelPlanner() {
  const [accounts, setAccounts] = useState(readInitialAccounts);

  const [currentEmail, setCurrentEmail] = useState(() => {
    if (typeof window === 'undefined') return SEED_DEMO_ACCOUNT.email;
    return window.localStorage.getItem(STORAGE_KEYS.CURRENT_EMAIL) || SEED_DEMO_ACCOUNT.email;
  });

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN) === 'true';
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(STORAGE_KEYS.DARK_MODE) === 'true';
  });

  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window === 'undefined') return 'home';
    return window.localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB) || 'home';
  });

  const [isLoginView, setIsLoginView] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // State form đăng nhập / đăng ký
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // State bộ lọc trang chủ
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('destination');

  // State bộ lọc Trang Điểm Đến
  const [destSearch, setDestSearch] = useState('');
  const [destRegion, setDestRegion] = useState('all');
  const [destType, setDestType] = useState('all');

  // State bộ lọc Trang Ẩm Thực
  const [foodSearch, setFoodSearch] = useState('');
  const [foodRegion, setFoodRegion] = useState('all');
  const [foodCategory, setFoodCategory] = useState('all');

  // State bộ lọc Trang Quán Ăn
  const [restaurantSearch, setRestaurantSearch] = useState('');
  const [restaurantRegion, setRestaurantRegion] = useState('all');
  const [restaurantType, setRestaurantType] = useState('all');

  // State bộ lọc Trang Văn Hóa
  const [cultureSearch, setCultureSearch] = useState('');
  const [cultureRegion, setCultureRegion] = useState('all');
  const [cultureType, setCultureType] = useState('all');

  // State Tư vấn AI
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState([
    {
      sender: 'ai',
      text: 'Xin chào! Tôi là trợ lý AI du lịch TravelPlanner. Bạn muốn tôi tư vấn lịch trình hoặc địa điểm nào không?'
    }
  ]);

  // Tài khoản đang hoạt động
  const activeAccount =
    accounts[currentEmail] ||
    Object.values(accounts)[0] ||
    SEED_DEMO_ACCOUNT;

  const userProfile = activeAccount.profile;
  const trips = activeAccount.trips || [];
  const posts = activeAccount.posts || [];
  const savedItems = activeAccount.savedItems || [];

  const updateCurrentAccount = (updater) => {
    setAccounts((prev) => {
      const base =
        prev[currentEmail] ||
        createNewAccountData({
          name: 'Thành viên mới',
          email: currentEmail || 'user@example.com',
          password: ''
        });
      const nextAcc = typeof updater === 'function' ? updater(base) : { ...base, ...updater };
      return {
        ...prev,
        [nextAcc.email]: nextAcc
      };
    });
  };

  // Đồng bộ localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    } catch {
      // Bỏ qua lỗi quota lưu trữ nếu có
    }
  }, [accounts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.CURRENT_EMAIL, currentEmail);
    } catch {}
  }, [currentEmail]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, String(isLoggedIn));
    } catch {}
  }, [isLoggedIn]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.DARK_MODE, String(isDarkMode));
    } catch {}
  }, [isDarkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, activeTab);
    } catch {}
  }, [activeTab]);

  // State Lịch trình
  const [selectedTripId, setSelectedTripId] = useState(() => trips[0]?.id ?? null);
  const [tripName, setTripName] = useState('');
  const [destination, setDestination] = useState('');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState('');

  useEffect(() => {
    if (!trips.some((t) => t.id === selectedTripId)) {
      setSelectedTripId(trips[0]?.id ?? null);
    }
  }, [trips, selectedTripId]);

  // State thêm hoạt động
  const [newActivity, setNewActivity] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  // State Quy đổi tiền tệ
  const [amount, setAmount] = useState(100);
  const [currency, setCurrency] = useState('USD');
  const exchangeRates = { USD: 25400, EUR: 27500, JPY: 165, KRW: 18 };

  // State cho Góc chia sẻ
  const [showPostModal, setShowPostModal] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newImage, setNewImage] = useState('');

  // State chỉnh sửa hồ sơ
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState(userProfile.name);
  const [tempBio, setTempBio] = useState(userProfile.bio);

  useEffect(() => {
    setTempName(userProfile.name);
    setTempBio(userProfile.bio);
    setIsEditingProfile(false);
  }, [userProfile.email, userProfile.name, userProfile.bio]);

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    const normalizedEmail = authEmail.trim().toLowerCase();

    if (!normalizedEmail) {
      setAuthError('Vui lòng nhập email.');
      return;
    }

    if (!isLoginView) {
      // Đăng ký tài khoản mới -> quay về màn hình Đăng nhập để người dùng đăng nhập
      if (!authName.trim()) {
        setAuthError('Vui lòng nhập họ và tên.');
        return;
      }

      if (accounts[normalizedEmail]) {
        setAuthError('Email này đã được đăng ký. Vui lòng chuyển sang Đăng nhập hoặc dùng email khác.');
        return;
      }

      const freshAccount = createNewAccountData({
        name: authName,
        email: normalizedEmail,
        password: authPassword
      });

      setAccounts((prev) => ({
        ...prev,
        [normalizedEmail]: freshAccount
      }));
      setIsLoggedIn(false);
      setIsLoginView(true);
      setAuthName('');
      setAuthEmail(normalizedEmail);
      setAuthPassword('');
      setAuthNotice('Tạo tài khoản thành công! Vui lòng nhập mật khẩu và bấm Đăng nhập để vào trang chủ.');
      return;
    }

    // Đăng nhập -> kiểm tra tài khoản & mật khẩu rồi vào trang chủ
    const existing = accounts[normalizedEmail];
    if (!existing) {
      setAuthError('Tài khoản chưa tồn tại. Vui lòng bấm Đăng ký để tạo tài khoản mới.');
      return;
    }

    if (existing.password && existing.password !== authPassword) {
      setAuthError('Mật khẩu không chính xác.');
      return;
    }

    setCurrentEmail(normalizedEmail);
    setSelectedTripId(existing.trips?.[0]?.id ?? null);
    setActiveTab('home');
    setIsLoggedIn(true);
    setAuthEmail('');
    setAuthPassword('');
    setAuthNotice('');
  };

  const handleLogout = () => {
    setIsEditingProfile(false);
    setIsMobileMenuOpen(false);
    setAuthError('');
    setAuthNotice('');
    setIsLoggedIn(false);
  };

  const handleToggleSaveItem = (key) => {
    updateCurrentAccount((acc) => {
      const currentSaved = acc.savedItems || [];
      const exists = currentSaved.includes(key);
      const nextSaved = exists ? currentSaved.filter((k) => k !== key) : [...currentSaved, key];
      return {
        ...acc,
        savedItems: nextSaved
      };
    });
  };

  const handleSendAIMessage = (e) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMsg = aiInput;
    setAiMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setAiInput('');

    setTimeout(() => {
      const lower = userMsg.toLowerCase();
      let reply =
        'Tôi đã hiểu yêu cầu của bạn. TravelPlanner sẽ luôn đồng hành để mang đến cho bạn những trải nghiệm du lịch tuyệt vời nhất!';

      if (lower.includes('đà nẵng') || lower.includes('da nang') || lower.includes('dn')) {
        reply =
          'Đà Nẵng là điểm đến tuyệt vời! Bạn có thể ghé thăm Bà Nà Hills, Cầu Rồng, Phố cổ Hội An gần đó và thưởng thức mì Quảng, bánh xèo đặc sản nhé.';
      } else if (lower.includes('hà nội') || lower.includes('ha noi') || lower.includes('thủ đô')) {
        reply =
          'Thủ đô Hà Nội mang nét đẹp cổ kính với Phố cổ, Hồ Gươm, Lăng Bác và nền ẩm thực phong phú như phở, bún chả. Bạn muốn tôi gợi ý lịch trình mấy ngày ở đây?';
      } else if (lower.includes('hạ long') || lower.includes('ha long') || lower.includes('vịnh') || lower.includes('vinh')) {
        reply =
          'Vịnh Hạ Long là kỳ quan thiên nhiên thế giới với hàng ngàn hòn đảo đá vôi kỳ vĩ. Bạn nên trải nghiệm du thuyền ngủ đêm trên vịnh và thăm hang Sửng Sốt nhé!';
      } else if (
        lower.includes('chi tiết') ||
        lower.includes('chit tiệt') ||
        lower.includes('chi tiet') ||
        lower.includes('giúp') ||
        lower.includes('sgiups') ||
        lower.includes('hướng dẫn')
      ) {
        reply =
          "Dạ để xem thông tin cụ thể, bạn có thể bấm trực tiếp vào các mục như 'Điểm đến', 'Ẩm thực' hoặc 'Lịch trình' ở thanh menu nhé. Mọi dữ liệu đã được hệ thống tổng hợp rất chi tiết cho bạn!";
      } else if (lower.includes('giá') || lower.includes('chi phí') || lower.includes('tiền') || lower.includes('tốn')) {
        reply =
          "Chi phí chuyến đi sẽ phụ thuộc vào số ngày và địa điểm bạn chọn. Bạn có thể vào phần 'Lịch trình' để tự thiết kế kế hoạch, hệ thống sẽ giúp bạn ước tính chi phí hợp lý nhất!";
      } else if (lower.includes('chào') || lower.includes('hi ') || lower.includes('hello') || lower.includes('alo')) {
        reply = 'Xin chào bạn! Tôi là trợ lý AI ảo của TravelPlanner. Tôi có thể giúp gì cho chuyến du lịch sắp tới của bạn?';
      }

      setAiMessages((prev) => [...prev, { sender: 'ai', text: reply }]);
    }, 800);
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);
  };

  const handleHomeSearch = () => {
    if (selectedCategory === 'food') {
      setFoodSearch(searchQuery);
      setFoodRegion(selectedRegion);
      handleSelectTab('food');
    } else if (selectedCategory === 'culture') {
      setCultureSearch(searchQuery);
      setCultureRegion(selectedRegion);
      handleSelectTab('culture');
    } else {
      setDestSearch(searchQuery);
      setDestRegion(selectedRegion);
      handleSelectTab('destinations');
    }
  };

  // Các hàm lọc dữ liệu
  const filteredDestinations = destinationList.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(destSearch.toLowerCase()) ||
      item.location.toLowerCase().includes(destSearch.toLowerCase());
    const matchRegion = destRegion === 'all' || item.region === destRegion;
    const matchType = destType === 'all' || item.type === destType;
    return matchSearch && matchRegion && matchType;
  });

  const filteredFood = foodList.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(foodSearch.toLowerCase()) ||
      item.location.toLowerCase().includes(foodSearch.toLowerCase());
    const matchRegion = foodRegion === 'all' || item.region === foodRegion;
    const matchCategory = foodCategory === 'all' || item.category === foodCategory;
    return matchSearch && matchRegion && matchCategory;
  });

  const filteredRestaurants = restaurantList.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(restaurantSearch.toLowerCase()) ||
      item.address.toLowerCase().includes(restaurantSearch.toLowerCase());
    const matchRegion = restaurantRegion === 'all' || item.region === restaurantRegion;
    const matchType = restaurantType === 'all' || item.type === restaurantType;
    return matchSearch && matchRegion && matchType;
  });

  const filteredCulture = cultureList.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(cultureSearch.toLowerCase()) ||
      item.location.toLowerCase().includes(cultureSearch.toLowerCase());
    const matchRegion = cultureRegion === 'all' || item.region === cultureRegion;
    const matchType = cultureType === 'all' || item.type === cultureType;
    return matchSearch && matchRegion && matchType;
  });

  const ensureTripForItem = (acc, fallbackDest) => {
    if (acc.trips && acc.trips.length > 0) {
      return { trips: acc.trips, tripId: selectedTripId || acc.trips[0].id };
    }
    const created = {
      id: Date.now(),
      name: `Chuyến đi ${fallbackDest || 'Khám phá'}`,
      destination: fallbackDest || 'Việt Nam',
      budget: 'Chưa nhập',
      startDate: '',
      days: [
        { day: 'Ngày 1', activities: [] },
        { day: 'Ngày 2', activities: [] }
      ],
      checklist: ['Thẻ Căn Cước / Hộ Chiếu']
    };
    return { trips: [created], tripId: created.id };
  };

  const handleAddActivityToCurrentOrNew = (activityText, fallbackDest) => {
    let targetTripId = null;
    updateCurrentAccount((acc) => {
      const { trips: baseTrips, tripId } = ensureTripForItem(acc, fallbackDest);
      targetTripId = tripId;
      const nextTrips = baseTrips.map((t) => {
        if (t.id !== tripId) return t;
        const updatedDays = [...t.days];
        if (!updatedDays[0]) {
          updatedDays[0] = { day: 'Ngày 1', activities: [] };
        }
        updatedDays[0] = {
          ...updatedDays[0],
          activities: [...updatedDays[0].activities, activityText]
        };
        return { ...t, days: updatedDays };
      });
      return { ...acc, trips: nextTrips };
    });
    if (targetTripId) {
      setSelectedTripId(targetTripId);
    }
    handleSelectTab('schedule');
  };

  const handleCreateTrip = (e) => {
    e.preventDefault();
    if (!tripName || !destination) return;
    const newTrip = {
      id: Date.now(),
      name: tripName,
      destination,
      budget: budget ? Number(budget).toLocaleString('vi-VN') + ' VNĐ' : 'Chưa nhập',
      startDate,
      days: [
        { day: 'Ngày 1', activities: [] },
        { day: 'Ngày 2', activities: [] }
      ],
      checklist: ['Thẻ Căn Cước / Hộ Chiếu']
    };
    updateCurrentAccount((acc) => ({
      ...acc,
      trips: [...(acc.trips || []), newTrip]
    }));
    setSelectedTripId(newTrip.id);
    setTripName('');
    setDestination('');
    setBudget('');
    setStartDate('');
    handleSelectTab('schedule');
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!newActivity || !selectedTripId) return;
    updateCurrentAccount((acc) => ({
      ...acc,
      trips: (acc.trips || []).map((trip) => {
        if (trip.id !== selectedTripId) return trip;
        const updatedDays = [...trip.days];
        if (!updatedDays[selectedDayIndex]) {
          updatedDays[selectedDayIndex] = { day: `Ngày ${selectedDayIndex + 1}`, activities: [] };
        }
        updatedDays[selectedDayIndex] = {
          ...updatedDays[selectedDayIndex],
          activities: [...updatedDays[selectedDayIndex].activities, newActivity]
        };
        return { ...trip, days: updatedDays };
      })
    }));
    setNewActivity('');
  };

  const navItems = [
    { id: 'home', label: 'Trang chủ', icon: Home },
    { id: 'destinations', label: 'Điểm đến', icon: MapPin },
    { id: 'food', label: 'Ẩm thực', icon: UtensilsCrossed },
    { id: 'restaurants', label: 'Quán ăn', icon: Store },
    { id: 'culture', label: 'Văn hóa', icon: Landmark },
    { id: 'schedule', label: 'Lịch trình', icon: Calendar },
    { id: 'map', label: 'Bản đồ', icon: Map },
    { id: 'community', label: 'Góc chia sẻ', icon: Share2 }
  ];

  const currentTrip = trips.find((t) => t.id === selectedTripId) || trips[0];

  // MÀN HÌNH ĐĂNG NHẬP / ĐĂNG KÝ
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
        <div className="bg-slate-800 p-6 sm:p-8 rounded-2xl border border-slate-700 w-full max-w-md space-y-6 shadow-xl">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-blue-500 flex items-center justify-center gap-2">
              ✈️ TravelPlanner
            </h1>
            <p className="text-xs text-slate-400">
              {isLoginView ? 'Đăng nhập để quản lý lịch trình' : 'Tạo tài khoản mới'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
              {authError}
            </div>
          )}

          {authNotice && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs">
              {authNotice}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {!isLoginView && (
              <div>
                <label className="text-xs text-slate-300 block mb-1">Họ và Tên</label>
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Nhập họ và tên của bạn"
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500"
                  required
                />
              </div>
            )}
            <div>
              <label className="text-xs text-slate-300 block mb-1">Email</label>
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="ban@example.com"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="text-xs text-slate-300 block mb-1">Mật khẩu</label>
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-xl text-sm outline-none focus:border-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 font-bold rounded-lg transition shadow-md"
            >
              {isLoginView ? 'Đăng nhập' : 'Tạo tài khoản'}
            </button>
          </form>

          <div className="text-center text-sm text-slate-400">
            {isLoginView ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
            <button
              type="button"
              className="text-blue-400 hover:underline font-semibold"
              onClick={() => {
                setAuthError('');
                setAuthNotice('');
                setIsLoginView(!isLoginView);
              }}
            >
              {isLoginView ? 'Đăng ký' : 'Đăng nhập'}
            </button>
          </div>

          {/* Link GitHub ngay dưới nút đăng nhập */}
          <div className="pt-2 border-t border-slate-700 text-center">
            <a
              href="https://github.com/nguyenthihuyentram/travel-planner"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-400 hover:text-blue-300 underline inline-flex items-center gap-1.5"
            >
              <span>Xem GitHub Repository của dự án</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    );
  }

  // GIAO DIỆN CHÍNH SAU KHI ĐĂNG NHẬP
  return (
    <div className={`flex flex-col md:flex-row min-h-screen ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-800'}`}>
      {/* HEADER MOBILE */}
      <header
        className={`md:hidden flex items-center justify-between px-4 py-3 border-b sticky top-0 z-40 ${
          isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleSelectTab('home')}>
          <span className="text-xl">✈️</span>
          <span className="font-bold text-lg text-blue-500 tracking-tight">TravelPlanner</span>
        </div>
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Mở menu điều hướng"
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* OVERLAY TRÊN MOBILE */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        />
      )}

      {/* SIDEBAR BÊN TRÁI */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 border-r flex flex-col justify-between shrink-0 transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
      >
        <div className="overflow-y-auto">
          <div
            className={`p-5 flex items-center justify-between cursor-pointer ${
              isDarkMode ? 'border-slate-700' : 'border-slate-100'
            }`}
            onClick={() => handleSelectTab('home')}
          >
            <div className="flex items-center gap-2">
              <span className="text-xl">✈️</span>
              <span className="font-bold text-xl text-blue-500 tracking-tight">TravelPlanner</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMobileMenuOpen(false);
              }}
              aria-label="Đóng menu"
              className="md:hidden p-1 text-slate-400 hover:text-slate-600"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 dark:bg-slate-700 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleSelectTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all mt-4 ${
                activeTab === 'profile'
                  ? 'bg-blue-50 text-blue-600 dark:bg-slate-700 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <User size={18} />
              <span>Xem hồ sơ tài khoản</span>
            </button>
          </nav>
        </div>

        <div
          className={`p-3 border-t space-y-2.5 ${
            isDarkMode ? 'border-slate-700 bg-slate-800/80' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="w-full py-2 px-3 border rounded-xl text-xs font-medium flex items-center justify-center gap-2 border-slate-300 dark:border-slate-600 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition"
          >
            {isDarkMode ? <Sun size={15} className="text-yellow-400" /> : <Moon size={15} />}
            <span>Chế độ {isDarkMode ? 'Sáng' : 'Tối'}</span>
          </button>

          <div
            className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
              isDarkMode ? 'bg-slate-700/60 border-slate-600' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shrink-0 shadow-sm">
              {userProfile.name.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate leading-tight">
                {userProfile.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {userProfile.email}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất"
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition shrink-0"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* NỘI DUNG CHÍNH */}
      <main className="flex-1 w-full p-4 sm:p-6 md:p-8 overflow-x-hidden relative">
        {/* TAB TRANG CHỦ */}
        {activeTab === 'home' && (
          <div className="space-y-8 md:space-y-12">
            <div
              className="relative rounded-2xl md:rounded-3xl overflow-hidden min-h-[380px] md:min-h-[420px] flex flex-col justify-center items-center text-center p-4 sm:p-6 md:p-12 bg-cover bg-center shadow-xl"
              style={{
                backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.55)), url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80')`
              }}
            >
              <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 sm:p-5 md:p-6 rounded-2xl shadow-2xl max-w-4xl w-full text-left space-y-4 text-slate-800 dark:text-white border border-white/20">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      ĐIỂM ĐẾN HOẶC MÓN ĂN
                    </label>
                    <input
                      type="text"
                      placeholder="Hạ Long, Hội An, Phở bò, Tràng An..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="md:col-span-3 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      VÙNG MIỀN
                    </label>
                    <select
                      value={selectedRegion}
                      onChange={(e) => setSelectedRegion(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="all">Toàn bộ 3 miền</option>
                      <option value="north">Miền Bắc</option>
                      <option value="central">Miền Trung</option>
                      <option value="south">Miền Nam</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      TRẢI NGHIỆM
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="destination">Điểm đến</option>
                      <option value="food">Ẩm thực</option>
                      <option value="culture">Văn hóa</option>
                    </select>
                  </div>

                  <div className="md:col-span-2 flex items-end">
                    <button
                      type="button"
                      onClick={handleHomeSearch}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <span>Khám phá ngay</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Điểm đến thịnh hành:</span>
                    {trendingTags.map((tag, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setDestSearch(tag);
                          handleSelectTab('destinations');
                        }}
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 font-medium transition"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                    Trải Nghiệm Đa Dạng
                  </p>
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold">
                    Hành Trình Theo Phong Cách Của Bạn
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {categoryCards.map((card) => (
                  <div
                    key={card.id}
                    onClick={() => {
                      if (card.id === 'foodtour') {
                        handleSelectTab('food');
                      } else if (card.id === 'culture') {
                        handleSelectTab('culture');
                      } else {
                        handleSelectTab('destinations');
                      }
                    }}
                    className={`group relative rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl cursor-pointer ${
                      isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span
                        className={`absolute top-3 left-3 ${card.badgeBg} text-white font-bold text-[10px] uppercase px-2.5 py-1 rounded-full shadow`}
                      >
                        {card.badge}
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <h3 className="font-bold text-base group-hover:text-blue-600 transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {card.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB ĐIỂM ĐẾN */}
        {activeTab === 'destinations' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold">Danh Sách Điểm Đến Hấp Dẫn</h1>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Khám phá danh thắng, di sản và địa điểm nghỉ dưỡng nổi tiếng khắp Việt Nam
                </p>
              </div>

              <div
                className={`p-4 rounded-2xl border flex flex-col md:flex-row items-center gap-3 ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div className="relative flex-1 w-full">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm tên điểm đến hoặc tỉnh thành..."
                    value={destSearch}
                    onChange={(e) => setDestSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={destRegion}
                  onChange={(e) => setDestRegion(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="all">Tất cả Miền</option>
                  <option value="north">Miền Bắc</option>
                  <option value="central">Miền Trung</option>
                  <option value="south">Miền Nam</option>
                </select>

                <select
                  value={destType}
                  onChange={(e) => setDestType(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="all">Loại hình (Tất cả)</option>
                  <option value="beach">Biển đảo</option>
                  <option value="mountain">Núi rừng / Săn mây</option>
                  <option value="culture">Văn hóa / Lịch sử</option>
                </select>
              </div>
            </div>

            {filteredDestinations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDestinations.map((item) => {
                  const saveKey = `dest-${item.id}`;
                  const isSaved = savedItems.includes(saveKey);
                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between ${
                        isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <span className="absolute top-3 left-3 bg-blue-600 text-white font-bold text-[10px] uppercase px-2.5 py-1 rounded-full shadow">
                            {item.tag}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleSaveItem(saveKey)}
                            aria-label="Lưu địa điểm"
                            className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-slate-800/80 hover:bg-white backdrop-blur-md rounded-full text-slate-600 dark:text-white transition"
                          >
                            <Heart
                              size={16}
                              className={isSaved ? 'fill-red-500 text-red-500' : ''}
                            />
                          </button>
                        </div>

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                              <MapPin size={13} />
                              {item.location}
                            </span>
                            <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                              <Star size={14} className="fill-amber-400 text-amber-400" />
                              <span>{item.rating}</span>
                              <span className="text-slate-400 font-normal">({item.reviews})</span>
                            </div>
                          </div>

                          <h3 className="text-lg font-bold group-hover:text-blue-600 transition-colors">
                            {item.name}
                          </h3>

                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            handleAddActivityToCurrentOrNew(`Tham quan ${item.name}`, item.location)
                          }
                          className="w-full py-2 bg-blue-50 dark:bg-slate-700 hover:bg-blue-600 hover:text-white text-blue-600 dark:text-blue-400 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1"
                        >
                          <Plus size={14} />
                          <span>Thêm vào lịch trình</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={`p-12 text-center rounded-2xl border ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <p className="text-slate-500 text-sm">Không tìm thấy điểm đến nào phù hợp với từ khóa của bạn.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB ẨM THỰC */}
        {activeTab === 'food' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold">Khám Phá Ẩm Thực Việt Nam</h1>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Thưởng thức các món ăn đặc sản 3 miền hấp dẫn và chuẩn vị nhất
                </p>
              </div>

              <div
                className={`p-4 rounded-2xl border flex flex-col md:flex-row items-center gap-3 ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div className="relative flex-1 w-full">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm tên món ăn (Phở, Bún bò, Bánh mì...)"
                    value={foodSearch}
                    onChange={(e) => setFoodSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={foodRegion}
                  onChange={(e) => setFoodRegion(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="all">Tất cả Miền</option>
                  <option value="north">Ẩm thực Miền Bắc</option>
                  <option value="central">Ẩm thực Miền Trung</option>
                  <option value="south">Ẩm thực Miền Nam</option>
                </select>

                <select
                  value={foodCategory}
                  onChange={(e) => setFoodCategory(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="all">Thể loại (Tất cả)</option>
                  <option value="noodle">Món Bún / Phở / Mì</option>
                  <option value="rice">Món Cơm / Lẩu / Cá</option>
                  <option value="streetfood">Ăn vặt / Bánh ngọt</option>
                </select>
              </div>
            </div>

            {filteredFood.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFood.map((item) => {
                  const saveKey = `food-${item.id}`;
                  const isSaved = savedItems.includes(saveKey);
                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between ${
                        isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <span className="absolute top-3 left-3 bg-red-600 text-white font-bold text-[10px] uppercase px-2.5 py-1 rounded-full shadow">
                            {item.tag}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleSaveItem(saveKey)}
                            aria-label="Lưu món ăn"
                            className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-slate-800/80 hover:bg-white backdrop-blur-md rounded-full text-slate-600 dark:text-white transition"
                          >
                            <Heart
                              size={16}
                              className={isSaved ? 'fill-red-500 text-red-500' : ''}
                            />
                          </button>
                        </div>

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-red-500 flex items-center gap-1">
                              <UtensilsCrossed size={13} />
                              {item.location}
                            </span>
                            <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                              <Star size={14} className="fill-amber-400 text-amber-400" />
                              <span>{item.rating}</span>
                              <span className="text-slate-400 font-normal">({item.reviews})</span>
                            </div>
                          </div>

                          <h3 className="text-lg font-bold group-hover:text-blue-600 transition-colors">
                            {item.name}
                          </h3>

                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>

                          <div className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                            💵 Giá khoảng:{' '}
                            <span className="text-emerald-600 dark:text-emerald-400">{item.price}</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            handleAddActivityToCurrentOrNew(`Thưởng thức món ${item.name}`, item.location)
                          }
                          className="w-full py-2 bg-red-50 dark:bg-slate-700 hover:bg-red-600 hover:text-white text-red-600 dark:text-red-400 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1"
                        >
                          <Plus size={14} />
                          <span>Thêm vào lịch trình ăn uống</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={`p-12 text-center rounded-2xl border ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <p className="text-slate-500 text-sm">Không tìm thấy món ăn nào phù hợp với từ khóa của bạn.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB QUÁN ĂN */}
        {activeTab === 'restaurants' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold">Top Quán Ăn & Nhà Hàng Nổi Tiếng</h1>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Danh sách quán ăn ngon chuẩn vị, chất lượng hàng đầu được cộng đồng du lịch yêu thích
                </p>
              </div>

              <div
                className={`p-4 rounded-2xl border flex flex-col md:flex-row items-center gap-3 ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div className="relative flex-1 w-full">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm tên quán ăn, địa chỉ..."
                    value={restaurantSearch}
                    onChange={(e) => setRestaurantSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={restaurantRegion}
                  onChange={(e) => setRestaurantRegion(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="all">Tất cả Miền</option>
                  <option value="north">Miền Bắc</option>
                  <option value="central">Miền Trung</option>
                  <option value="south">Miền Nam</option>
                </select>

                <select
                  value={restaurantType}
                  onChange={(e) => setRestaurantType(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="all">Mô hình (Tất cả)</option>
                  <option value="traditional">Quán truyền thống</option>
                  <option value="restaurant">Nhà hàng</option>
                  <option value="street">Quán vỉa hè / Bánh mì</option>
                </select>
              </div>
            </div>

            {filteredRestaurants.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRestaurants.map((item) => {
                  const saveKey = `rest-${item.id}`;
                  const isSaved = savedItems.includes(saveKey);
                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between ${
                        isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <span className="absolute top-3 left-3 bg-emerald-600 text-white font-bold text-[10px] uppercase px-2.5 py-1 rounded-full shadow">
                            {item.tag}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleSaveItem(saveKey)}
                            aria-label="Lưu quán ăn"
                            className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-slate-800/80 hover:bg-white backdrop-blur-md rounded-full text-slate-600 dark:text-white transition"
                          >
                            <Heart
                              size={16}
                              className={isSaved ? 'fill-red-500 text-red-500' : ''}
                            />
                          </button>
                        </div>

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                              <Store size={13} />
                              {item.openTime}
                            </span>
                            <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                              <Star size={14} className="fill-amber-400 text-amber-400" />
                              <span>{item.rating}</span>
                              <span className="text-slate-400 font-normal">({item.reviews})</span>
                            </div>
                          </div>

                          <h3 className="text-lg font-bold group-hover:text-blue-600 transition-colors">
                            {item.name}
                          </h3>

                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1">
                            <MapPin size={13} className="shrink-0 mt-0.5 text-blue-500" />
                            <span>{item.address}</span>
                          </p>

                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>

                          <div className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                            💵 Mức giá:{' '}
                            <span className="text-emerald-600 dark:text-emerald-400">{item.price}</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            handleAddActivityToCurrentOrNew(
                              `Ghé quán: ${item.name} (${item.address})`,
                              item.address
                            )
                          }
                          className="w-full py-2 bg-emerald-50 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-emerald-600 dark:text-emerald-400 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1"
                        >
                          <Plus size={14} />
                          <span>Thêm địa điểm vào lịch trình</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={`p-12 text-center rounded-2xl border ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <p className="text-slate-500 text-sm">Không tìm thấy quán ăn nào phù hợp với tìm kiếm của bạn.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB VĂN HÓA */}
        {activeTab === 'culture' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold">Di Sản, Lễ Hội & Văn Hóa Việt Nam</h1>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Khám phá các di sản văn hóa phi vật thể, lễ hội truyền thống và làng nghề đặc sắc
                </p>
              </div>

              <div
                className={`p-4 rounded-2xl border flex flex-col md:flex-row items-center gap-3 ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div className="relative flex-1 w-full">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Tìm tên di sản, lễ hội, địa điểm..."
                    value={cultureSearch}
                    onChange={(e) => setCultureSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={cultureRegion}
                  onChange={(e) => setCultureRegion(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="all">Tất cả Miền</option>
                  <option value="north">Miền Bắc</option>
                  <option value="central">Miền Trung</option>
                  <option value="south">Miền Nam</option>
                </select>

                <select
                  value={cultureType}
                  onChange={(e) => setCultureType(e.target.value)}
                  className="w-full md:w-44 px-3 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="all">Phân loại (Tất cả)</option>
                  <option value="heritage">Di sản UNESCO</option>
                  <option value="festival">Lễ hội truyền thống</option>
                  <option value="village">Làng nghề thủ công</option>
                </select>
              </div>
            </div>

            {filteredCulture.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCulture.map((item) => {
                  const saveKey = `cult-${item.id}`;
                  const isSaved = savedItems.includes(saveKey);
                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between ${
                        isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <span className="absolute top-3 left-3 bg-amber-600 text-white font-bold text-[10px] uppercase px-2.5 py-1 rounded-full shadow">
                            {item.tag}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleSaveItem(saveKey)}
                            aria-label="Lưu văn hóa"
                            className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-slate-800/80 hover:bg-white backdrop-blur-md rounded-full text-slate-600 dark:text-white transition"
                          >
                            <Heart
                              size={16}
                              className={isSaved ? 'fill-red-500 text-red-500' : ''}
                            />
                          </button>
                        </div>

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                              <Landmark size={13} />
                              {item.location}
                            </span>
                            <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                              <Star size={14} className="fill-amber-400 text-amber-400" />
                              <span>{item.rating}</span>
                              <span className="text-slate-400 font-normal">({item.reviews})</span>
                            </div>
                          </div>

                          <h3 className="text-lg font-bold group-hover:text-blue-600 transition-colors">
                            {item.name}
                          </h3>

                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Calendar size={13} className="text-blue-500 shrink-0" />
                            <span>
                              Thời gian:{' '}
                              <strong className="text-slate-700 dark:text-slate-200">{item.time}</strong>
                            </span>
                          </p>

                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            handleAddActivityToCurrentOrNew(
                              `Khám phá văn hóa: ${item.name} tại ${item.location}`,
                              item.location
                            )
                          }
                          className="w-full py-2 bg-amber-50 dark:bg-slate-700 hover:bg-amber-600 hover:text-white text-amber-600 dark:text-amber-400 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1"
                        >
                          <Plus size={14} />
                          <span>Thêm vào lịch trình trải nghiệm</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={`p-12 text-center rounded-2xl border ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <p className="text-slate-500 text-sm">
                  Không tìm thấy thông tin văn hóa nào phù hợp với tìm kiếm của bạn.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB LỊCH TRÌNH */}
        {activeTab === 'schedule' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 xl:col-span-4 space-y-6">
              <div
                className={`p-5 rounded-2xl border ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                } space-y-4`}
              >
                <h2 className="font-bold text-base flex items-center gap-2">
                  <span className="text-blue-600">┼</span> Tạo Lịch Trình Mới
                </h2>
                <form onSubmit={handleCreateTrip} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Tên chuyến đi (VD: Đi Đà Lạt 3N2Đ)"
                    value={tripName}
                    onChange={(e) => setTripName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm outline-none dark:bg-slate-700 dark:border-slate-600"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Điểm đến (VD: Đà Lạt)"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl text-sm outline-none dark:bg-slate-700 dark:border-slate-600"
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Ngân sách (VND)"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-sm outline-none dark:bg-slate-700 dark:border-slate-600"
                    />
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl text-sm outline-none dark:bg-slate-700 dark:border-slate-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition shadow"
                  >
                    Khởi Tạo Chuyến Đi
                  </button>
                </form>
              </div>

              <div
                className={`p-5 rounded-2xl border ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                } space-y-4`}
              >
                <h2 className="font-bold text-base flex items-center gap-2">
                  <span>💱</span> Quy Đổi Tiền Tệ
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="px-3 py-2 border rounded-xl text-sm outline-none dark:bg-slate-700 dark:border-slate-600"
                  />
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="px-3 py-2 border rounded-xl text-sm outline-none dark:bg-slate-700 dark:border-slate-600"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="JPY">JPY (¥)</option>
                    <option value="KRW">KRW (₩)</option>
                  </select>
                </div>
                <div className={`p-4 rounded-xl text-center ${isDarkMode ? 'bg-slate-700' : 'bg-blue-50'}`}>
                  <p className="text-xs text-slate-500 dark:text-slate-300 mb-1">Giá trị quy đổi VNĐ</p>
                  <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
                    {(amount * exchangeRates[currency]).toLocaleString('vi-VN')} VNĐ
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              {currentTrip ? (
                <div
                  className={`p-6 rounded-2xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                  } space-y-6 shadow-sm`}
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 border-b pb-4 dark:border-slate-700">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold">{currentTrip.name}</h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3 mt-1">
                        <span>📍 {currentTrip.destination}</span>
                        <span>📅 {currentTrip.startDate || 'Chưa định ngày'}</span>
                        <span>💰 {currentTrip.budget}</span>
                      </p>
                    </div>

                    {trips.length > 1 && (
                      <select
                        value={currentTrip.id}
                        onChange={(e) => setSelectedTripId(Number(e.target.value))}
                        className="px-3 py-2 border rounded-xl text-xs font-semibold outline-none dark:bg-slate-700 dark:border-slate-600"
                      >
                        {trips.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <Clock size={18} className="text-blue-600" /> Chi Tiết Lịch Trình
                    </h3>

                    <form onSubmit={handleAddActivity} className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={selectedDayIndex}
                        onChange={(e) => setSelectedDayIndex(Number(e.target.value))}
                        className="px-3 py-2 border rounded-xl text-sm dark:bg-slate-700 dark:border-slate-600 outline-none"
                      >
                        <option value={0}>Ngày 1</option>
                        <option value={1}>Ngày 2</option>
                        <option value={2}>Ngày 3</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Thêm hoạt động..."
                        value={newActivity}
                        onChange={(e) => setNewActivity(e.target.value)}
                        className="flex-1 px-4 py-2 border rounded-xl text-sm outline-none dark:bg-slate-700 dark:border-slate-600"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition"
                      >
                        Thêm
                      </button>
                    </form>

                    <div className="grid md:grid-cols-2 gap-4 pt-2">
                      {currentTrip.days.map((dayItem, idx) => (
                        <div
                          key={idx}
                          className={`p-4 rounded-xl border ${
                            isDarkMode ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <h4 className="font-bold text-sm text-blue-600 dark:text-blue-400 mb-2">
                            {dayItem.day}
                          </h4>
                          <ul className="space-y-1 text-sm">
                            {dayItem.activities.length > 0 ? (
                              dayItem.activities.map((act, actIdx) => (
                                <li key={actIdx} className="flex items-center gap-2">
                                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span>
                                  <span>{act}</span>
                                </li>
                              ))
                            ) : (
                              <li className="text-xs text-slate-400 italic">Chưa có hoạt động</li>
                            )}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className={`p-12 rounded-2xl border ${
                    isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                  } min-h-[400px] flex items-center justify-center text-center`}
                >
                  <p className="text-slate-400 text-sm">Chưa có chuyến đi nào. Hãy tạo lịch trình mới ở bên trái.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB HỒ SƠ TÀI KHOẢN */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold">Hồ Sơ Tài Khoản</h1>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Quản lý thông tin cá nhân và lịch sử hoạt động của bạn trên TravelPlanner
              </p>
            </div>

            <div
              className={`p-6 rounded-2xl border shadow-sm space-y-6 ${
                isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-extrabold text-3xl flex items-center justify-center shadow-lg shrink-0">
                  {userProfile.name.charAt(0).toUpperCase()}
                </div>

                <div className="text-center sm:text-left space-y-1.5 flex-1 w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h2 className="text-xl font-bold">{userProfile.name}</h2>
                    <span className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[11px] font-bold rounded-full w-fit mx-auto sm:mx-0">
                      ⭐ {userProfile.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{userProfile.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t dark:border-slate-700 text-center">
                <div
                  className={`p-3 rounded-xl border ${
                    isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <p className="text-lg font-extrabold text-blue-600">{trips.length}</p>
                  <p className="text-[11px] text-slate-500">Chuyến đi</p>
                </div>
                <div
                  className={`p-3 rounded-xl border ${
                    isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <p className="text-lg font-extrabold text-emerald-600">{posts.length}</p>
                  <p className="text-[11px] text-slate-500">Bài review</p>
                </div>
                <div
                  className={`p-3 rounded-xl border ${
                    isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <p className="text-lg font-extrabold text-purple-600">{savedItems.length}</p>
                  <p className="text-[11px] text-slate-500">Đã lưu</p>
                </div>
              </div>

              <div className="pt-4 border-t dark:border-slate-700 space-y-4">
                {!isEditingProfile ? (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Giới thiệu bản thân (Bio)
                      </span>
                      <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border dark:border-slate-700/60">
                        &ldquo;{userProfile.bio}&rdquo;
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTempName(userProfile.name);
                          setTempBio(userProfile.bio);
                          setIsEditingProfile(true);
                        }}
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
                      >
                        <span>✏️ Chỉnh sửa hồ sơ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Bạn có chắc chắn muốn đăng xuất khỏi tài khoản không?')) {
                            handleLogout();
                          }
                        }}
                        className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                      >
                        <span>🚪 Đăng xuất tài khoản</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-xl border dark:border-slate-700">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600">
                        Chỉnh sửa thông tin
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="text-slate-400 hover:text-red-500 text-xs font-bold"
                      >
                        ✕ Đóng
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-semibold block mb-1 text-slate-500">Họ và tên</label>
                        <input
                          type="text"
                          value={tempName}
                          onChange={(e) => setTempName(e.target.value)}
                          className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold block mb-1 text-slate-500">
                          Giới thiệu bản thân (Bio)
                        </label>
                        <textarea
                          rows={3}
                          value={tempBio}
                          onChange={(e) => setTempBio(e.target.value)}
                          className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="px-4 py-2 border text-xs font-medium rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextName = tempName.trim() || userProfile.name;
                          updateCurrentAccount((acc) => ({
                            ...acc,
                            profile: {
                              ...acc.profile,
                              name: nextName,
                              bio: tempBio
                            }
                          }));
                          setIsEditingProfile(false);
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow transition"
                      >
                        Lưu thay đổi
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB BẢN ĐỒ */}
        {activeTab === 'map' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold">Bản Đồ Du Lịch Việt Nam</h1>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Tra cứu không gian trực quan các điểm đến, quán ăn và di sản nổi bật
              </p>
            </div>

            <div
              className={`p-4 rounded-2xl border overflow-hidden shadow-sm ${
                isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              <div className="w-full h-[420px] sm:h-[550px] rounded-xl overflow-hidden">
                <iframe
                  title="Google Map Viet Nam"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.494674620092!2d106.69830207688756!3d10.772033659223847!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f40a3b49e59%3A0xa1bd14e483a6c2db!2zTmjDoCBWxMSjbiBDaOG7pyBUaOG6oW4gSOG7kyBDaMOtIE1pbmg!5e0!3m2!1svi!2svn!4v1710000000000!5m2!1svi!2svn"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        )}

        {/* NÚT VÀ KHUNG CỬA SỔ TƯ VẤN AI */}
        <div className="fixed bottom-5 right-5 z-40">
          {isAIChatOpen && (
            <div
              className={`mb-3 w-80 sm:w-96 rounded-2xl shadow-2xl border flex flex-col overflow-hidden transition-all duration-300 ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🤖</span>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider">Trợ lý AI TravelPlanner</h3>
                    <p className="text-[10px] text-blue-100 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span> Trực tuyến sẵn sàng hỗ trợ
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAIChatOpen(false)}
                  className="text-white/80 hover:text-white text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition"
                >
                  ✕
                </button>
              </div>

              <div className="p-4 h-72 overflow-y-auto space-y-3 text-xs flex flex-col">
                {aiMessages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none shadow-sm'
                          : isDarkMode
                          ? 'bg-slate-700 text-slate-200 rounded-bl-none'
                          : 'bg-slate-100 text-slate-700 rounded-bl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendAIMessage}
                className={`p-3 border-t flex items-center gap-2 ${
                  isDarkMode ? 'border-slate-700 bg-slate-900/50' : 'border-slate-100 bg-slate-50'
                }`}
              >
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Nhập câu hỏi du lịch của bạn..."
                  className={`flex-1 px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDarkMode
                      ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500'
                      : 'bg-white border-slate-200 text-slate-800'
                  }`}
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition shrink-0"
                >
                  Gửi
                </button>
              </form>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsAIChatOpen(!isAIChatOpen)}
            className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-full shadow-xl flex items-center gap-2 transition-all transform hover:scale-105"
          >
            <span className="text-base">🤖</span>
            <span>Tư vấn AI</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
          </button>
        </div>

        {/* TAB GÓC CHIA SẺ */}
        {activeTab === 'community' && (
          <div className="space-y-6 relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold">Góc Chia Sẻ & Review Du Lịch</h1>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Nơi cộng đồng chia sẻ những trải nghiệm thực tế, kinh nghiệm và hình ảnh các chuyến đi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPostModal(true)}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-1.5 shrink-0"
              >
                <span>✏️ Viết bài review</span>
              </button>
            </div>

            {posts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className={`p-5 rounded-2xl border space-y-4 shadow-sm transition hover:shadow-md ${
                      isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow">
                        {post.avatar}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">{post.author}</h4>
                        <p className="text-[11px] text-slate-400">
                          {post.time} • 📍 {post.location}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {post.content}
                    </p>

                    {post.image && (
                      <div className="rounded-xl overflow-hidden h-48">
                        <img src={post.image} alt="Review" className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t dark:border-slate-700 text-xs text-slate-500">
                      <button
                        type="button"
                        onClick={() => {
                          updateCurrentAccount((acc) => ({
                            ...acc,
                            posts: (acc.posts || []).map((p) =>
                              p.id === post.id ? { ...p, likes: p.likes + 1 } : p
                            )
                          }));
                        }}
                        className="flex items-center gap-1.5 hover:text-red-500 transition font-medium"
                      >
                        <span>❤️ {post.likes} Thích</span>
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-1.5 hover:text-blue-500 transition font-medium"
                      >
                        <span>💬 {post.comments} Bình luận</span>
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-1.5 hover:text-blue-500 transition font-medium"
                      >
                        <span>🔗 Chia sẻ</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className={`p-12 text-center rounded-2xl border ${
                  isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}
              >
                <p className="text-slate-500 text-sm">
                  Tài khoản của bạn chưa có bài review nào. Hãy bấm &ldquo;Viết bài review&rdquo; để chia sẻ trải nghiệm đầu tiên!
                </p>
              </div>
            )}

            {showPostModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <div
                  className={`w-full max-w-lg p-6 rounded-2xl border shadow-xl space-y-4 ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800">
                    <h3 className="text-lg font-bold">Viết Bài Review Du Lịch</h3>
                    <button
                      type="button"
                      onClick={() => setShowPostModal(false)}
                      className="text-slate-400 hover:text-red-500 font-bold text-lg"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-semibold block mb-1">Địa điểm / Tỉnh thành</label>
                      <input
                        type="text"
                        placeholder="VD: Đà Nẵng, Phú Quốc..."
                        value={newLocation}
                        onChange={(e) => setNewLocation(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold block mb-1">Nội dung review</label>
                      <textarea
                        rows={4}
                        placeholder="Chia sẻ cảm nhận, lịch trình hoặc quán ăn ngon..."
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold block mb-1">Link hình ảnh minh họa (URL)</label>
                      <input
                        type="text"
                        placeholder="Dán link ảnh (https://...)"
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowPostModal(false)}
                      className="px-4 py-2 rounded-xl border text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newContent.trim()) {
                          window.alert('Vui lòng nhập nội dung bài viết!');
                          return;
                        }
                        const newPostItem = {
                          id: Date.now(),
                          author: userProfile.name,
                          avatar: userProfile.name.charAt(0).toUpperCase(),
                          time: 'Vừa xong',
                          location: newLocation || 'Việt Nam',
                          content: newContent,
                          image:
                            newImage ||
                            'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
                          likes: 0,
                          comments: 0
                        };
                        updateCurrentAccount((acc) => ({
                          ...acc,
                          posts: [newPostItem, ...(acc.posts || [])]
                        }));
                        setNewContent('');
                        setNewLocation('');
                        setNewImage('');
                        setShowPostModal(false);
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow transition"
                    >
                      Đăng bài
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}