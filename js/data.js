/* ============================================================
   DỮ LIỆU HỘI THÁNH — Chỉ cần sửa file này để cập nhật website.
   (Không cần biết lập trình: sửa chữ trong dấu ngoặc kép "...")
   ============================================================ */

window.VEC_DATA = {
  // ---------- CẬP NHẬT NỘI DUNG BẰNG GOOGLE SHEETS (tùy chọn) ----------
  sheet: {
    url: "",
    tabs: {
      announcements: "ThongBao",
      events: "SuKien",
      sermons: "BaiGiang",
      studies: "HocKinhThanh",
      services: "GioNhom",
      contact: "LienHe",
    },
  },

  // ---------- Thông tin chung ----------
  church: {
    name: "Hội Thánh Tin Lành Việt Nam tại Singapore",
    nameEn: "Vietnamese Evangelical Church (Singapore)",
    founded: 1999,
    email: "info@vec.church",
    phone: "+65 9068 3275",
    whatsapp: "",
    facebook: "",
    youtube: "",
    zalo: "",
  },

  // ---------- Địa điểm nhóm lại ----------
  location: {
    name: "Hội Thánh Tin Lành Việt Nam (Singapore)",
    address: "Queenstown Baptist Church, 495 Margaret Drive, Singapore 149305",
    floor: "Tầng 3 (Hall of Hope)",
    note: "Gần trạm MRT Queenstown (EW19), đi thang máy lên Tầng 3, có chỗ gửi xe trong khuôn viên.",
    mapUrl: "https://maps.app.goo.gl/NK8UqSdqmQAh9buQ9",
    mapQuery: "Hội Thánh Tin Lành Việt Nam (Singapore), 495 Margaret Dr, Level 3 Hall of Hope, Singapore 149305",
  },

  // ---------- Giờ nhóm ----------
  // weekday: 0 = Chúa Nhật, 1 = Thứ Hai, ... 4 = Thứ Năm, ... 6 = Thứ Bảy
  // time: giờ bắt đầu 24h theo giờ Singapore (dùng tính đếm ngược & file lịch .ics)
  // timeLabel: nhãn hiển thị trên giao diện
  services: [
    {
      title: "Thờ phượng Chúa Nhật",
      weekday: 0,
      time: "17:15",
      timeLabel: "5:15 PM",
      durationMin: 120,
      where: "Queenstown Baptist Church — Tầng 3 (Hall of Hope)",
      heroWhere: "Queenstown Baptist Church",
      desc: "Ca ngợi Chúa, cầu nguyện và nghe giảng Lời Chúa bằng tiếng Việt mỗi chiều Chúa Nhật. Hội Thánh luôn có thông dịch tiếng Anh và tiếng Hoa cho người nước ngoài đến tham dự cùng.",
      icon: "church",
      primary: true,
      overrides: [
        {
          date: "2026-12-20",
          time: "18:00",
          timeLabel: "6:00 PM",
          durationMin: 150,
          where: "Queenstown Baptist Church — Tầng 4 (Level 4)",
          heroWhere: "Queenstown Baptist Church",
          note: "Chúa Nhật 20/12 này nhóm lúc 6:00 PM (dời từ 5:15 PM) — cùng Đêm Thánh Nhạc Giáng Sinh tại Tầng 4.",
        },
      ],
      tag: "Hằng tuần",
    },
    {
      title: "Học Kinh Thánh",
      weekday: 4,
      time: "20:00",
      timeLabel: "8:00 PM",
      durationMin: 90,
      where: "Trực tuyến qua Zoom",
      desc: "Cùng học Lời Chúa và cầu nguyện chung mỗi tối Thứ Năm qua Zoom.",
      icon: "book",
      primary: false,
      tag: "Hằng tuần",
    },
  ],

  // ---------- Các mục nội dung sẽ bổ sung khi có dữ liệu ----------
  announcements: [],
  events: [
    {
      title: "Đêm Thánh Nhạc Giáng Sinh",
      date: "2026-12-20",
      time: "6:00 – 8:30 PM",
      where: "Queenstown Baptist Church, 495 Margaret Drive, Tầng 4",
      image: "/uploads/thanh-nhac-giang-sinh-2026.jpg",
      desc: "Đêm ca ngợi Chúa mừng lễ Giáng Sinh do Hội Thánh Tin Lành Việt Nam tại Singapore tổ chức. Chúa Nhật 20/12 này Hội Thánh nhóm lúc 6:00 PM (thay vì 5:15 PM hằng tuần) tại Tầng 4 — kính mời quý vị và người thân cùng đến thông công, lắng nghe Lời Chúa và dâng lời ca tôn vinh Chúa.",
    },
  ],
  sermons: [],
  studies: [],
  ministries: [],

  // ---------- Câu gốc theo ngày (Bản Hiệu Đính 2010 — bible.com/vi/bible/151) ----------
  verses: [
    {
      text: "Vì Đức Chúa Trời yêu thương thế gian đến nỗi đã ban Con Một của Ngài, hầu cho hễ ai tin Con ấy không bị hư mất mà được sự sống đời đời.",
      ref: "Giăng 3:16",
    },
    {
      text: "Hỡi những ai mệt mỏi và gánh nặng, hãy đến với Ta, Ta sẽ cho các ngươi được an nghỉ.",
      ref: "Ma-thi-ơ 11:28",
    },
  ],
};
