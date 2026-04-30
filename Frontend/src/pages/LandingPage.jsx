import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  Grid,
  Stack,
  IconButton,
  AppBar,
  Toolbar,
  useTheme,
  Fade,
  Slide,
  Zoom,
  Paper,
} from '@mui/material';
import Language from '@mui/icons-material/Language';
import Apple from '@mui/icons-material/Apple';
import Android from '@mui/icons-material/Android';
import Handyman from '@mui/icons-material/Handyman';
import PersonSearch from '@mui/icons-material/PersonSearch';
import CheckCircle from '@mui/icons-material/CheckCircle';
import Speed from '@mui/icons-material/Speed';
import Shield from '@mui/icons-material/Shield';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import { useNavigate } from 'react-router-dom';

const CONTENT = {
  en: {
    title: "FixPay",
    subtitle: "Your Trusted Partner for Every Task",
    heroTitle: "Get Things Done, Better and Faster",
    heroDesc: "The ultimate marketplace connecting skilled workers with those who need them. Safe, secure, and seamless payments.",
    workBtn: "Work with Us",
    hireBtn: "Hire Workers",
    howItWorks: "How It Works",
    steps: [
      { title: "Post a Task", desc: "Describe what you need help with and set your budget." },
      { title: "Get Offers", desc: "Skilled workers will bid on your task in real-time." },
      { title: "Choose & Pay", desc: "Review profiles and pay securely through the app." }
    ],
    features: [
      { title: "Fast Delivery", icon: <Speed />, desc: "Find help in minutes, not hours." },
      { title: "Verified Workers", icon: <Shield />, desc: "Every worker goes through AI identity verification." },
      { title: "Secure Payments", icon: <CheckCircle />, desc: "Funds are held safely until the job is done." }
    ],
    download: "Available on",
    footer: "© 2026 FixPay. All rights reserved.",
    dir: "ltr",
    font: "'Outfit', sans-serif"
  },
  ar: {
    title: "فيكس باي",
    subtitle: "شريكك الموثوق لكل المهام",
    heroTitle: "أنجز مهامك بشكل أفضل وأسرع",
    heroDesc: "المنصة الأمثل للربط بين العمال المهرة ومن يحتاجون إليهم. مدفوعات آمنة، سهلة، وموثوقة.",
    workBtn: "اعمل معنا",
    hireBtn: "وظف عمالاً",
    howItWorks: "كيف يعمل؟",
    steps: [
      { title: "انشر مهمة", desc: "حدد ما تحتاجه وضع الميزانية المناسبة لك." },
      { title: "احصل على عروض", desc: "سيقوم العمال المهرة بتقديم عروضهم في الوقت الفعلي." },
      { title: "اختر وادفع", desc: "راجع الملفات الشخصية وادفع بأمان عبر التطبيق." }
    ],
    features: [
      { title: "سرعة الإنجاز", icon: <Speed />, desc: "ابحث عن المساعدة في دقائق وليس ساعات." },
      { title: "عمال موثوقون", icon: <Shield />, desc: "كل عامل يمر بعملية تحقق بالذكاء الاصطناعي." },
      { title: "مدفوعات آمنة", icon: <CheckCircle />, desc: "تظل الأموال في أمان حتى اكتمال المهمة." }
    ],
    download: "متوفر على",
    footer: "© 2026 فيكس باي. جميع الحقوق محفوظة.",
    dir: "rtl",
    font: "'Cairo', sans-serif"
  }
};

export default function LandingPage() {
  const [lang, setLang] = useState('en');
  const [scrolled, setScrolled] = useState(false);
  const theme = useTheme();
  const navigate = useNavigate();
  const t = CONTENT[lang];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleLang = () => setLang(l => l === 'en' ? 'ar' : 'en');

  return (
    <Box sx={{ 
      dir: t.dir, 
      fontFamily: t.font,
      bgcolor: '#f8fafc',
      minHeight: '100vh',
      color: '#1e293b',
      overflowX: 'hidden'
    }}>
      {/* Header */}
      <AppBar 
        position="fixed" 
        elevation={0}
        sx={{ 
          background: scrolled ? 'rgba(255, 255, 255, 0.8)' : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(0,0,0,0.05)' : 'none',
          transition: 'all 0.3s ease'
        }}
      >
        <Container maxWidth="lg">
          <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
            <Typography 
              variant="h5" 
              fontWeight={900} 
              sx={{ 
                color: 'primary.main', 
                letterSpacing: '-1px',
                cursor: 'pointer'
              }}
            >
              {t.title}
            </Typography>

            <Stack direction="row" spacing={2} alignItems="center">
              <Button 
                variant="text" 
                color="inherit" 
                onClick={() => navigate('/login')}
                sx={{ fontWeight: 600 }}
              >
                Admin
              </Button>
              <IconButton onClick={toggleLang} color="primary">
                <Language />
                <Typography variant="body2" sx={{ ml: 0.5, fontWeight: 700 }}>
                  {lang === 'en' ? 'عربي' : 'EN'}
                </Typography>
              </IconButton>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Hero Section */}
      <Box sx={{ 
        pt: { xs: 15, md: 20 }, 
        pb: { xs: 10, md: 15 },
        background: 'radial-gradient(circle at 10% 20%, rgba(37, 99, 235, 0.05) 0%, rgba(255, 255, 255, 0) 50%)'
      }}>
        <Container maxWidth="lg">
          <Grid container spacing={8} alignItems="center">
            <Grid item xs={12} md={7}>
              <Fade in timeout={1000}>
                <Box>
                  <Typography 
                    variant="overline" 
                    color="primary" 
                    fontWeight={800} 
                    sx={{ letterSpacing: '2px' }}
                  >
                    {t.subtitle}
                  </Typography>
                  <Typography 
                    variant="h1" 
                    sx={{ 
                      fontSize: { xs: '2.5rem', md: '4rem' }, 
                      fontWeight: 900, 
                      lineHeight: 1.1,
                      mb: 3,
                      mt: 1,
                      background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}
                  >
                    {t.heroTitle}
                  </Typography>
                  <Typography 
                    variant="h6" 
                    color="text.secondary" 
                    sx={{ mb: 5, maxWidth: '540px', lineHeight: 1.6, fontWeight: 400 }}
                  >
                    {t.heroDesc}
                  </Typography>

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button 
                      variant="contained" 
                      size="large"
                      startIcon={<Handyman />}
                      sx={{ 
                        px: 4, py: 2, borderRadius: '12px', fontSize: '1.1rem', fontWeight: 700,
                        boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.4)'
                      }}
                    >
                      {t.workBtn}
                    </Button>
                    <Button 
                      variant="outlined" 
                      size="large"
                      startIcon={<PersonSearch />}
                      sx={{ 
                        px: 4, py: 2, borderRadius: '12px', fontSize: '1.1rem', fontWeight: 700,
                        borderWidth: '2px', '&:hover': { borderWidth: '2px' }
                      }}
                    >
                      {t.hireBtn}
                    </Button>
                  </Stack>

                  {/* App Store Badges */}
                  <Stack direction="row" spacing={3} sx={{ mt: 6, opacity: 0.7 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Apple />
                      <Box>
                        <Typography variant="caption" display="block">{t.download}</Typography>
                        <Typography variant="body2" fontWeight={700}>App Store</Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Android />
                      <Box>
                        <Typography variant="caption" display="block">{t.download}</Typography>
                        <Typography variant="body2" fontWeight={700}>Google Play</Typography>
                      </Box>
                    </Box>
                  </Stack>
                </Box>
              </Fade>
            </Grid>

            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Zoom in timeout={1200}>
                <Box sx={{ position: 'relative' }}>
                  <Box 
                    component="img"
                    src={lang === 'en' ? "/mockup_en.png" : "/mockup_ar.png"}
                    sx={{ 
                      width: '100%', 
                      maxWidth: '400px', 
                      display: 'block', 
                      mx: 'auto',
                      filter: 'drop-shadow(0 25px 25px rgba(0,0,0,0.15))',
                      animation: 'float 6s ease-in-out infinite'
                    }}
                  />
                  <style>
                    {`@keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-20px); } 100% { transform: translateY(0px); } }`}
                  </style>
                </Box>
              </Zoom>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features */}
      <Box sx={{ py: 15, bgcolor: '#ffffff' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {t.features.map((f, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Paper 
                  elevation={0}
                  sx={{ 
                    p: 4, 
                    borderRadius: '24px', 
                    height: '100%',
                    bgcolor: 'rgba(37, 99, 235, 0.02)',
                    border: '1px solid rgba(0,0,0,0.05)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-10px)',
                      boxShadow: '0 20px 25px -5px rgba(0,0,0,0.05)',
                      bgcolor: 'white'
                    }
                  }}
                >
                  <Box sx={{ 
                    color: 'primary.main', 
                    mb: 2, 
                    display: 'flex', 
                    width: 50, 
                    height: 50, 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    borderRadius: '12px',
                    bgcolor: 'rgba(37, 99, 235, 0.1)'
                  }}>
                    {f.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>{f.desc}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Steps */}
      <Box sx={{ py: 15 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" textAlign="center" fontWeight={900} sx={{ mb: 10 }}>{t.howItWorks}</Typography>
          <Grid container spacing={4}>
            {t.steps.map((s, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Box textAlign="center">
                  <Box sx={{ 
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    bgcolor: 'primary.main', 
                    color: 'white', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    mx: 'auto', 
                    mb: 3,
                    fontSize: '1.5rem',
                    fontWeight: 900
                  }}>
                    {i + 1}
                  </Box>
                  <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>{s.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{s.desc}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ py: 10, borderTop: '1px solid rgba(0,0,0,0.05)', textAlign: 'center' }}>
        <Container maxWidth="lg">
          <Typography variant="h6" fontWeight={900} color="primary" sx={{ mb: 2 }}>{t.title}</Typography>
          <Typography variant="body2" color="text.secondary">{t.footer}</Typography>
        </Container>
      </Box>
    </Box>
  );
}
