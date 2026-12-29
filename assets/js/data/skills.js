export const skills = [
  {
    icon: 'code',
    en: 'Programming Languages',
    vi: 'Ngôn ngữ lập trình',
    stack: ['C', 'C++', 'Python'],
  },
  {
    icon: 'cpu',
    en: 'Embedded Systems & RTOS',
    vi: 'Hệ thống nhúng & RTOS',
    stack: ['ESP32', 'ESP32-S3', 'FreeRTOS', 'GPIO', 'ADC', 'I2C', 'UART', 'USB CDC'],
  },
  {
    icon: 'brain',
    en: 'Edge AI & TinyML',
    vi: 'Edge AI & TinyML',
    stack: ['TensorFlow Lite for Microcontrollers', 'On-Device Inference', 'Model Quantization'],
  },
  {
    icon: 'flow',
    en: 'FPGA & Digital Design',
    vi: 'FPGA & Thiết kế số',
    stack: ['Verilog HDL', 'Xilinx Vivado', 'Icarus Verilog', 'Cadence Xcelium', 'Verilog Testbench', 'Arty Z7-20'],
  },
  {
    icon: 'layers',
    en: 'Development Tools',
    vi: 'Công cụ phát triển',
    stack: ['PlatformIO', 'STM32CubeIDE', 'KiCad', 'Linux (Ubuntu VM)', 'Git', 'GitHub', 'GitHub Actions', 'Docker', 'Cloudflare Tunnel'],
  },
  {
    icon: 'server',
    en: 'IoT Backend & Web',
    vi: 'IoT Backend & Web',
    stack: ['Node.js', 'Express.js', 'Next.js', 'React', 'Tailwind CSS', 'HTML', 'CSS', 'WebSocket',
      'PostgreSQL', 'Cloudflare Workers'],
  },
];

// The two scrolling rows have their own order and include tools beyond the six cards.
export const skillRows = [
  [
    'C', 'C++', 'Python', 'ESP32', 'ESP32-S3', 'FreeRTOS', 'GPIO', 'ADC',
    'I2C', 'UART', 'USB CDC', 'Sensors', 'TensorFlow Lite for Microcontrollers', 'On-Device Inference',
    'Model Quantization', 'Verilog HDL', 'Xilinx Vivado', 'Icarus Verilog', 'Cadence Xcelium', 'Arty Z7-20',
  ],
  [
    'Verilog Testbench', 'PlatformIO', 'STM32CubeIDE', 'KiCad', 'NumPy', 'scikit-learn', 'Linux (Ubuntu VM)', 'Git', 'GitHub', 'GitHub Actions', 'Docker',
    'Cloudflare Workers', 'Workers VPC', 'Cloudflare Tunnel', 'Node.js', 'Express.js', 'PostgreSQL',
    'WebSocket', 'REST APIs', 'Next.js', 'React', 'Tailwind CSS', 'HTML', 'CSS',
  ],
];
