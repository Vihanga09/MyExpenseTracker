// src/screens/OnboardingScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Animated,
  StatusBar,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// ─── Animated Floating Orb Component ───────────────────────────────────────
const FloatingOrb = ({ size, color, initialX, initialY, duration, delay }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.3)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entry animation
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 1,
        duration: 800,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0.6,
        duration: 800,
        delay,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous floating
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -20,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: 10,
            duration: duration,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 20,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: -10,
            duration: duration,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.orb,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          left: initialX,
          top: initialY,
          opacity,
          transform: [{ translateY }, { translateX }, { scale }],
        },
      ]}
    />
  );
};

// ─── Animated Icon Component (Replaces Lottie) ────────────────────────────
const AnimatedIcon = ({ emoji, pageIndex, currentPage }) => {
  const scale = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const bounceY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (currentPage === pageIndex) {
      // Reset
      scale.setValue(0);
      rotate.setValue(0);

      // Entry animation
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        tension: 50,
        useNativeDriver: true,
      }).start();

      // Continuous gentle bounce
      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceY, {
            toValue: -12,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(bounceY, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Subtle rotation pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(rotate, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(rotate, {
            toValue: 0,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [currentPage]);

  const rotateInterpolate = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['-5deg', '5deg'],
  });

  return (
    <Animated.View
      style={{
        transform: [
          { scale },
          { translateY: bounceY },
          { rotate: rotateInterpolate },
        ],
      }}
    >
      <Text style={styles.heroEmoji}>{emoji}</Text>
    </Animated.View>
  );
};

// ─── Main Onboarding Screen ───────────────────────────────────────────────
export default function OnboardingScreen({ navigation }) {
  const [currentPage, setCurrentPage] = useState(0);

  // Animation refs for content transitions
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.9)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Onboarding slide data
  const onboardingData = [
    {
      emoji: '💰',
      title: 'Track Every Penny',
      subtitle: 'Smart Expense Logging',
      description:
        'Effortlessly log your daily expenses with a tap. Your financial data stays securely synced in the cloud — always accessible, never lost.',
      gradient: ['#0f0c29', '#302b63', '#24243e'],
      accentColor: '#a78bfa',
      orbColors: ['rgba(167, 139, 250, 0.3)', 'rgba(139, 92, 246, 0.2)', 'rgba(196, 181, 253, 0.15)'],
    },
    {
      emoji: '📊',
      title: 'Visual Insights',
      subtitle: 'Analytics Dashboard',
      description:
        'Beautiful charts and breakdowns show exactly where your money goes. Spot spending patterns and make smarter financial decisions instantly.',
      gradient: ['#0f0c29', '#1a1a4e', '#24243e'],
      accentColor: '#818cf8',
      orbColors: ['rgba(129, 140, 248, 0.3)', 'rgba(99, 102, 241, 0.2)', 'rgba(165, 180, 252, 0.15)'],
    },
    {
      emoji: '🎯',
      title: 'Budget Mastery',
      subtitle: 'Stay On Target',
      description:
        'Set monthly budget limits and receive real-time alerts before you overspend. Take full control of your financial goals with precision.',
      gradient: ['#0f0c29', '#1e1b4b', '#24243e'],
      accentColor: '#c084fc',
      orbColors: ['rgba(192, 132, 252, 0.3)', 'rgba(168, 85, 247, 0.2)', 'rgba(216, 180, 254, 0.15)'],
    },
  ];

  // Initial card animation
  useEffect(() => {
    Animated.spring(cardScale, {
      toValue: 1,
      friction: 6,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, []);

  // Page transition animation
  const animateTransition = (nextPage) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -30, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      setCurrentPage(nextPage);
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 60, useNativeDriver: true }),
      ]).start();
    });
  };

  // Button press animation
  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.92,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const handleNext = () => {
    if (currentPage < onboardingData.length - 1) {
      animateTransition(currentPage + 1);
    } else {
      navigation.replace('MainApp');
    }
  };

  const handleSkip = () => {
    navigation.replace('MainApp');
  };

  const currentData = onboardingData[currentPage];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <LinearGradient
        colors={currentData.gradient}
        style={styles.gradientBg}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* ─── Floating Decorative Orbs ─── */}
        <FloatingOrb size={180} color={currentData.orbColors[0]} initialX={-40} initialY={60} duration={4000} delay={0} />
        <FloatingOrb size={120} color={currentData.orbColors[1]} initialX={width - 80} initialY={150} duration={3500} delay={300} />
        <FloatingOrb size={90} color={currentData.orbColors[2]} initialX={width / 2 - 30} initialY={height - 280} duration={5000} delay={600} />
        <FloatingOrb size={60} color={currentData.orbColors[0]} initialX={30} initialY={height - 400} duration={3000} delay={200} />
        <FloatingOrb size={140} color={currentData.orbColors[1]} initialX={width - 120} initialY={height - 500} duration={4500} delay={400} />

        {/* ─── Skip Button ─── */}
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip} activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        {/* ─── Hero Animated Icon ─── */}
        <View style={styles.heroSection}>
          <View style={styles.iconGlow}>
            <AnimatedIcon emoji={currentData.emoji} pageIndex={currentPage} currentPage={currentPage} />
          </View>
        </View>

        {/* ─── Content Card with Glassmorphism ─── */}
        <Animated.View
          style={[
            styles.contentCard,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: cardScale }],
            },
          ]}
        >
          <LinearGradient
            colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.05)']}
            style={styles.glassCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Accent tag */}
            <View style={[styles.subtitleTag, { backgroundColor: `${currentData.accentColor}30` }]}>
              <Text style={[styles.subtitleText, { color: currentData.accentColor }]}>
                {currentData.subtitle}
              </Text>
            </View>

            <Text style={styles.title}>{currentData.title}</Text>
            <Text style={styles.description}>{currentData.description}</Text>
          </LinearGradient>
        </Animated.View>

        {/* ─── Bottom Controls ─── */}
        <View style={styles.footer}>
          {/* Step Indicators */}
          <View style={styles.indicatorRow}>
            {onboardingData.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  currentPage === index
                    ? [styles.activeIndicator, { backgroundColor: currentData.accentColor }]
                    : styles.inactiveIndicator,
                ]}
              />
            ))}
          </View>

          {/* Navigation Button */}
          <Animated.View style={{ transform: [{ scale: buttonScale }], width: '100%', alignItems: 'center' }}>
            <TouchableOpacity
              onPress={handleNext}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              activeOpacity={0.9}
              style={styles.buttonWrapper}
            >
              <LinearGradient
                colors={[currentData.accentColor, '#7c3aed']}
                style={styles.nextButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.nextButtonText}>
                  {currentPage === onboardingData.length - 1 ? 'Get Started' : 'Continue'}
                </Text>
                <Text style={styles.nextButtonIcon}>
                  {currentPage === onboardingData.length - 1 ? '🚀' : '→'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Page counter */}
          <Text style={styles.pageCounter}>
            {currentPage + 1} of {onboardingData.length}
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradientBg: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 60,
  },

  // Floating orbs
  orb: {
    position: 'absolute',
  },

  // Skip button
  skipButton: {
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight + 16 : 60,
    right: 24,
    zIndex: 10,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  skipText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  // Hero section
  heroSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
  },
  iconGlow: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    // Shadow glow
    shadowColor: '#a78bfa',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
    elevation: 20,
  },
  heroEmoji: {
    fontSize: 72,
  },

  // Content card
  contentCard: {
    paddingHorizontal: 24,
    marginBottom: 10,
  },
  glassCard: {
    borderRadius: 28,
    padding: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    // Glassmorphism shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  subtitleTag: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginBottom: 16,
  },
  subtitleText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.65)',
    lineHeight: 24,
    letterSpacing: 0.2,
  },

  // Footer
  footer: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'android' ? 30 : 40,
    alignItems: 'center',
  },
  indicatorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  indicator: {
    height: 4,
    borderRadius: 2,
    marginHorizontal: 4,
  },
  activeIndicator: {
    width: 32,
  },
  inactiveIndicator: {
    width: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  buttonWrapper: {
    width: '100%',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    width: '100%',
    // Button shadow
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  nextButtonIcon: {
    fontSize: 18,
    marginLeft: 8,
    color: '#ffffff',
  },
  pageCounter: {
    marginTop: 16,
    color: 'rgba(255,255,255,0.35)',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
});