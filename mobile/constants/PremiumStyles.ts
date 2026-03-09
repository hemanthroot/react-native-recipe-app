import { StyleSheet, Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

export const THEME = {
    colors: {
        primary: '#064e3b', // Deep Emerald
        secondary: '#f2b90d', // Gold
        accent: '#10b981', // Emerald Bright
        background: '#022c22', // Forest Green for better visibility
        surface: 'rgba(255, 255, 255, 0.05)', // Refined subtle surface
        text: '#ffffff',
        textDim: '#94a3b8',
        border: 'rgba(242, 185, 13, 0.15)', // More subtle gold border
    },
    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        xxl: 48,
    },
    borderRadius: {
        sm: 8,
        md: 16,
        lg: 24,
        full: 9999,
    }
};

export const premiumStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: THEME.colors.background,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: THEME.spacing.lg,
    },
    glassCard: {
        backgroundColor: THEME.colors.surface,
        borderRadius: THEME.borderRadius.lg,
        padding: THEME.spacing.xl,
        borderWidth: 1,
        borderColor: 'rgba(242, 185, 13, 0.1)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.4,
        shadowRadius: 30,
        elevation: 15,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: THEME.colors.text,
        textAlign: 'center',
        marginBottom: THEME.spacing.sm,
        fontFamily: Platform.OS === 'ios' ? 'Optima' : 'serif',
        letterSpacing: 0.5,
    },
    subtitle: {
        fontSize: 16,
        color: THEME.colors.textDim,
        textAlign: 'center',
        marginBottom: THEME.spacing.xxl,
    },
    inputGroup: {
        marginBottom: THEME.spacing.lg,
    },
    label: {
        color: THEME.colors.secondary,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: THEME.spacing.xs,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    input: {
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        borderRadius: THEME.borderRadius.md,
        padding: THEME.spacing.md,
        color: THEME.colors.text,
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(148, 163, 184, 0.1)',
    },
    primaryButton: {
        backgroundColor: THEME.colors.secondary,
        borderRadius: THEME.borderRadius.full,
        paddingVertical: THEME.spacing.lg,
        alignItems: 'center',
        marginTop: THEME.spacing.md,
        shadowColor: THEME.colors.secondary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 10,
    },
    buttonText: {
        color: THEME.colors.background,
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    secondaryButton: {
        marginTop: THEME.spacing.xl,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: THEME.colors.textDim,
        fontSize: 14,
    },
    linkText: {
        color: THEME.colors.secondary,
        fontWeight: '600',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: THEME.spacing.xxl,
    },
    logo: {
        width: 120,
        height: 120,
        borderRadius: THEME.borderRadius.md,
    }
});
