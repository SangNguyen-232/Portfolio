const startYear = 2022;
const endYear = 2027;

export const timeline = {
  workTimeline: {
    icon: 'work',
    stack: ['ESP32', 'Sensors', 'C/C++', 'Node.js', 'PostgreSQL'],
    en: {
      period: 'Jun 2026 – Aug 2026',
      title: 'IoT Intern',
      place: 'Viettel Dak Lak — Viettel Group',
      type: 'On-site',
      points: [
        'Studied IoT architecture, industrial sensor interfacing and low-level ESP32 programming.',
        'Explored an enterprise IoT device-management platform and backend development with Node.js and PostgreSQL.',
        'Built an IoT sensor solution that sends hardware readings to a cloud backend and logs them.',
      ],
    },
    vi: {
      period: 'Tháng 6/2026 – Tháng 8/2026',
      title: 'Thực tập sinh IoT',
      place: 'Viettel Đắk Lắk — Tập đoàn Viettel',
      type: 'Trực tiếp',
      points: [
        'Tìm hiểu kiến trúc IoT, giao tiếp cảm biến công nghiệp và lập trình cấp thấp cho ESP32.',
        'Tìm hiểu nền tảng quản lý thiết bị IoT doanh nghiệp và phát triển backend với Node.js, PostgreSQL.',
        'Xây dựng giải pháp cảm biến IoT gửi dữ liệu từ phần cứng lên backend cloud và lưu nhật ký.',
      ],
    },
  },
  educationTimeline: {
    icon: 'cap',
    progress: 95,
    startYear,
    endYear,
    en: {
      period: `Sep ${startYear} – Nov ${endYear}`,
      location: 'Ho Chi Minh City, Vietnam',
      title: 'Bachelor of Computer Engineering',
      place: 'Ho Chi Minh City University of Technology — VNU-HCM',
    },
    vi: {
      period: `Tháng 9/${startYear} – Tháng 11/${endYear}`,
      location: 'TP. Hồ Chí Minh, Việt Nam',
      title: 'Cử nhân Kỹ thuật Máy tính',
      place: 'Trường Đại học Bách khoa – ĐHQG-HCM',
    },
  },
  certification: {
    icon: 'award',
    languages: [
      { width: 63, en: ['English', 'B1 Intermediate'], vi: ['Tiếng Anh', 'Trung cấp (B1)'] },
      { width: 100, en: ['Vietnamese', 'Native'], vi: ['Tiếng Việt', 'Bản ngữ'] },
    ],
    en: {
      title: 'Language Certification',
      subtitle: 'Issued by ETS',
      name: 'TOEIC (Listening & Reading)',
      period: 'Dec 2026',
      score: 'Score: 625',
      proficiency: 'Language Proficiency',
    },
    vi: {
      title: 'Chứng chỉ ngoại ngữ',
      subtitle: 'Do ETS cấp',
      name: 'TOEIC (Kỹ năng Nghe & Đọc)',
      period: 'Tháng 12/2026',
      score: 'Điểm: 625',
      proficiency: 'Ngoại ngữ',
    },
  },
};
