// styles/styles.js
import { StyleSheet } from 'react-native';

export const globalStyles = StyleSheet.create({
  // ✅ General Layout
  container: {
    flex: 1,
    backgroundColor: '#fdecea',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  screenWrapper: {
    padding: 20,
    backgroundColor: '#fdecea',
    flexGrow: 1,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fdecea',
  },

  // ✅ Text Styles
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 32,
    textAlign: 'center',
    color: '#c0392b',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 4,
    color: '#555',
  },
  headingText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  label: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 6,
  },
  gradientText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc2626',
  },

  // ✅ Buttons
  btnPrimary: {
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  btnOutline: {
    borderWidth: 2,
    borderColor: '#dc2626',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignItems: 'center',
  },

  // ✅ Inputs
  input: {
    height: 50,
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    marginBottom: 15,
    backgroundColor: '#fff',
    fontSize: 16,
  },

  // ✅ Cards
  card: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },

  // ✅ Spinner
  spinner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#dc2626',
    borderBottomColor: 'transparent',
  },
});
