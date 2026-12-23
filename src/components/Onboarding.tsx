import { useRef, useState } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    Animated,
    useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '@/context/SettingsContext';

type Props = {
    onFinish: () => void;
};

export default function Onboarding({ onFinish }: Props) {
    const { t, isDark, language, setLanguage } = useSettings();

    const [showLanguages, setShowLanguages] = useState(false);

    const languages = [
        { value: 'uz', label: '🇺🇿 O‘zbekcha' },
        { value: 'ru', label: '🇷🇺 Русский' },
        { value: 'en', label: '🇬🇧 English' },
    ] as const;
    const { height } = useWindowDimensions();

    const [page, setPage] = useState(0);
    const opacity = useRef(new Animated.Value(1)).current;

    const colors = {
        background: isDark ? '#121212' : '#FFFFFF',
        text: isDark ? '#FFFFFF' : '#171717',
        secondary: isDark ? '#AAAAAA' : '#666666',
        inactive: isDark ? '#383838' : '#DDDDDD',
        accent: '#FFC107',
    };

    const slides = [
        {
            image: require('../../assets/images/onboarding/plan.webp'),
            title: t.onboardingTitle1,
            description: t.onboardingDescription1,
        },
        {
            image: require('../../assets/images/onboarding/schedule.webp'),
            title: t.onboardingTitle2,
            description: t.onboardingDescription2,
        },
        {
            image: require('../../assets/images/onboarding/achievement.webp'),
            title: t.onboardingTitle3,
            description: t.onboardingDescription3,
        },
    ];

    const lastPage = page === slides.length - 1;

    function nextPage() {
        if (lastPage) {
            onFinish();
            return;
        }

        opacity.setValue(0);
        setPage(page + 1);

        Animated.timing(opacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }

    return (
        <SafeAreaView
            style={[
                styles.container,
                { backgroundColor: colors.background },
            ]}
        >
            <View style={styles.header}>
                <Text style={styles.logo}>Hozirkku.</Text>

                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                }}>
                    <View style={{ position: 'relative', zIndex: 100 }}>
                        <TouchableOpacity
                            onPress={() => setShowLanguages(!showLanguages)}
                            hitSlop={8}
                        >
                            <Text style={{
                                color: colors.text,
                                fontSize: 15,
                                fontWeight: '600',
                            }}>
                                {language.toUpperCase()} ▾
                            </Text>
                        </TouchableOpacity>

                        {showLanguages && (
                            <View style={{
                                position: 'absolute',
                                top: 24,
                                left: 0,
                                right: 0,
                                backgroundColor: colors.background,
                                borderRadius: 6,
                                elevation: 5,
                            }}>
                                {languages
                                    .filter(item => item.value !== language)
                                    .map(item => (
                                        <TouchableOpacity
                                            key={item.value}
                                            onPress={() => {
                                                void setLanguage(item.value);
                                                setShowLanguages(false);
                                            }}
                                            style={{
                                                alignItems: 'center',
                                                paddingVertical: 8,
                                            }}
                                        >
                                            <Text style={{
                                                color: colors.text,
                                                fontSize: 15,
                                            }}>
                                                {item.value.toUpperCase()}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                            </View>
                        )}
                    </View>

                    <TouchableOpacity onPress={onFinish}>
                        <Text style={{
                            color: colors.secondary,
                            fontSize: 15,
                        }}>
                            {t.onboardingSkip}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
            {showLanguages && (
                <View
                    style={{
                        backgroundColor: isDark ? '#252525' : '#F2F2F2',
                        borderRadius: 14,
                        padding: 8,
                    }}
                >
                    {languages.map((item) => (
                        <TouchableOpacity
                            key={item.value}
                            onPress={() => {
                                void setLanguage(item.value);
                                setShowLanguages(false);
                            }}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: 14,
                            }}
                        >
                            <Text style={{
                                fontSize: 17,
                                color: colors.text,
                            }}>
                                {item.label}
                            </Text>

                            {language === item.value && (
                                <Text style={{
                                    color: isDark ? '#FFC107' : '#946200',
                                    fontSize: 20,
                                }}>
                                    ✓
                                </Text>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            <Animated.View
                style={[styles.content, { opacity }]}
            >
                <Image
                    source={slides[page].image}
                    style={[
                        styles.image,
                        { height: Math.min(height * 0.38, 340) },
                    ]}
                    resizeMode="contain"
                />

                <Text
                    style={[styles.title, { color: colors.text }]}
                >
                    {slides[page].title}
                </Text>

                <Text
                    style={[
                        styles.description,
                        { color: colors.secondary },
                    ]}
                >
                    {slides[page].description}
                </Text>
            </Animated.View>

            <View style={styles.footer}>
                <View style={styles.dots}>
                    {slides.map((_, index) => (
                        <View
                            key={index}
                            style={{
                                height: 8,
                                width: page === index ? 28 : 8,
                                borderRadius: 8,
                                backgroundColor:
                                    page === index
                                        ? colors.accent
                                        : colors.inactive,
                            }}
                        />
                    ))}
                </View>

                <TouchableOpacity
                    style={styles.button}
                    onPress={nextPage}
                    activeOpacity={0.8}
                >
                    <Text style={styles.buttonText}>
                        {lastPage
                            ? t.onboardingStart
                            : t.onboardingNext}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 24,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 18,
    },
    logo: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#FFC107',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 20,
    },
    image: {
        width: '100%',
        borderRadius: 24,
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    description: {
        fontSize: 18,
        lineHeight: 27,
        textAlign: 'center',
    },
    footer: {
        gap: 24,
        paddingBottom: 24,
    },
    dots: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    button: {
        backgroundColor: '#FFC107',
        borderRadius: 18,
        minHeight: 58,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: '#121212',
        fontSize: 19,
        fontWeight: 'bold',
    },
});