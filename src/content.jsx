/* All site copy (EN / ZH) lives here. Edit this file to update the content. */
/* ── Translations ──────────────────────────────────────────────── */
export const T = {
  en: {
    tabs: ['About', 'Projects', 'Achievements', 'Experiments', 'Guestbook'],
    hero: {
      subtitle: "Master's Student · Researcher",
      institution: 'Dept. of Electrical Engineering, National Taiwan University',
    },
    about: {
      sectionSkills: 'Skills',
      sectionInterests: 'Interests',
      bio: [
        <>I am a first-year master's student in the Department of Electrical Engineering at National Taiwan University. My research focuses on <b>RACH-less satellite handover</b>, simulated using the <b>OpenAirInterface (OAI)</b> platform.</>,
        <>I intern at <b>TWBIO</b>, where I configure the Pioreactor system and develop plug-in modules to optimise yeast cultivation for astaxanthin yield and production efficiency.</>,
        <>I also work on the commercialisation of <b>space enzyme–protein scaffolding</b>, researching the enzymatic degradation of PET in space environments to produce feedstock for 3D printing.</>,
      ],
    },
    skills: [
      { label: 'Raspberry Pi Development',       desc: 'Embedded systems, IoT, and hardware prototyping' },
      { label: 'Aseptic Microbial Techniques',   desc: 'Sterile handling and microbial cultivation protocols' },
      { label: 'Remote Network Configuration',   desc: 'Network infrastructure setup and management' },
      { label: 'Business Development',           desc: 'Partnership development and cross-domain collaboration' },
    ],
    interests: [
      'Satellite Communication',
      'Bio-manufacturing',
      'Space Materials',
      'AI in Science',
    ],
    projects: {
      items: [
        { title: 'RACH-less Satellite Handover',  tag: 'Research',    desc: 'Simulating seamless satellite handover using the OpenAirInterface (OAI) platform.' },
        { title: 'Pioreactor Plugin Development',   tag: 'Engineering', desc: 'Developing automation modules to optimise yeast cultivation and maximise astaxanthin yield.' },
        { title: 'Space Enzyme–Protein Scaffold',   tag: 'BizDev',      desc: 'Commercialising enzymatic PET degradation in space environments for 3D-printing feedstock.' },
      ],
    },
    achievements: {
      rank:       '1st Place',
      name:       'RunSpace Competition 2025',
      division:   'Implementation & Enterprise Innovation Division',
      team:       'Team',
      teamName:   'Asta-sense',
      champion:   'Champion',
    },
    experiments: {
      tag:        'Microgravity Simulation',
      title:      'Dual-Axis Clinostat',
      body: [
        <>A <b>dual-axis clinostat</b> (3D clinostat) is a microgravity simulation device that rotates biological samples simultaneously around two perpendicular axes. By continuously randomising the orientation of the gravitational vector, it produces a time-averaged near-weightless environment — enabling researchers to study the effects of microgravity without leaving Earth.</>,
        <>This technology is used in space biology, plant gravitropism studies, and the development of bioprocesses for future space missions. The dual-axis design provides more isotropic compensation than a single-axis clinostat, making it suitable for long-duration biological experiments.</>,
      ],
    },
    guestbook: {
      inputPlaceholder: 'Leave a message for Thomas…',
      submit:      'Post',
      loginPrompt: 'Please log in to leave a message.',
      empty:       'No messages yet — be the first!',
      deleteBtn:   'Delete',
      charCount:   (n) => `${n} / 1000`,
    },
    auth: {
      loginTitle:    'Login',
      registerTitle: 'Register',
      usernameLabel: 'Username',
      passwordLabel: 'Password',
      avatarLabel:   'Profile Picture',
      optional:      'optional',
      noAccount:     "Don't have an account?",
      hasAccount:    'Already have an account?',
      loading:       'Processing…',
      logout:        'Logout',
      close:         'Close',
      loginBtn:      'Login',
      registerBtn:   'Register',
    },
    footer: '"Fake it, until you make it."',
    emailSubject: 'Hello Thomas',
    emailBody: 'Hi Thomas,\n\n',
  },

  zh: {
    tabs: ['關於我', '專案', '獲獎', '實驗', '留言板'],
    hero: {
      subtitle: '碩士研究生 · 研究人員',
      institution: '國立臺灣大學電機工程學系研究所',
    },
    about: {
      sectionSkills: '技能',
      sectionInterests: '興趣',
      bio: [
        <>我目前就讀國立臺灣大學電機工程學系碩士班一年級，研究方向為<b>衛星 NTN 免隨機存取換手（RACH-less Handover）</b>，使用 <b>OpenAirInterface（OAI）</b>平台進行系統模擬。</>,
        <>同時在 <b>TWBIO</b> 擔任實習生，負責 Pioreactor 生物反應器的系統配置與外掛模組開發，以優化酵母菌培養條件、提升蝦紅素產量與製程效率。</>,
        <>此外，我也參與<b>太空酵素蛋白質支架</b>的商業化推進工作，研究在太空環境中以酵素降解 PET 材料，將其轉化為可供 3D 列印使用的原料。</>,
      ],
    },
    skills: [
      { label: 'Raspberry Pi 開發',   desc: '嵌入式系統、IoT 與硬體原型開發' },
      { label: '無菌微生物操作',       desc: '無菌技術與微生物培養流程' },
      { label: '遠端網路配置與管理',   desc: '網路基礎架構建置與維運' },
      { label: '商業合作開發',         desc: '跨域夥伴關係建立與推進' },
    ],
    interests: [
      '衛星通訊系統',
      '生物製造自動化',
      '太空材料研究',
      'AI 科學應用',
    ],
    projects: {
      items: [
        { title: '衛星 NTN 免隨機存取換手（RACH-less Handover）',      tag: '研究',    desc: '以 OpenAirInterface (OAI) 平台模擬衛星無縫換手機制。' },
        { title: 'Pioreactor 開源專案實作', tag: '工程',    desc: '開發自動化模組，優化酵母菌培養條件，提升蝦紅素產量。' },
        { title: '太空酵素蛋白質支架',  tag: '商業開發', desc: '研究在太空環境中以酵素降解 PET，推動相關材料的商業應用。' },
      ],
    },
    achievements: {
      rank:       '第一名',
      name:       'RunSpace 競賽 2025',
      division:   '實作與企業創新組',
      team:       '團隊',
      teamName:   'Asta-sense',
      champion:   '冠軍',
    },
    experiments: {
      tag:        '微重力模擬',
      title:      '雙軸迴轉儀',
      body: [
        <>雙軸迴轉儀（3D Clinostat）是一種微重力模擬裝置，透過同時繞兩個垂直軸旋轉生物樣本，持續隨機化重力向量的方向，在時間平均下製造近似無重力的環境，讓研究人員無需進行太空飛行，即可在地面研究微重力對生物體的影響。</>,
        <>這項技術廣泛應用於太空生物學、植物向重力性研究，以及為未來太空任務設計的生物製程開發。相較於單軸設計，雙軸架構提供更完整的等向性補償，適合長時間生物實驗使用。</>,
      ],
    },
    guestbook: {
      inputPlaceholder: '留下你的訊息…',
      submit:      '送出',
      loginPrompt: '請先登入才能留言。',
      empty:       '目前沒有留言，快來留下第一則！',
      deleteBtn:   '刪除',
      charCount:   (n) => `${n} / 1000`,
    },
    auth: {
      loginTitle:    '登入',
      registerTitle: '註冊',
      usernameLabel: '帳號',
      passwordLabel: '密碼',
      avatarLabel:   '頭貼',
      optional:      '選填',
      noAccount:     '還沒有帳號？',
      hasAccount:    '已有帳號？',
      loading:       '處理中…',
      logout:        '登出',
      close:         '關閉',
      loginBtn:      '登入',
      registerBtn:   '註冊',
    },
    footer: '"Fake it, until you make it."',
    emailSubject: '您好，Thomas',
    emailBody: 'Thomas 您好，\n\n',
  },
}
