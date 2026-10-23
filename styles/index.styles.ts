import { Dimensions, StyleSheet } from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";

const { width: screenWidth } = Dimensions.get("window");
const isSmallScreen = screenWidth < 400;
const isMediumScreen = screenWidth >= 400 && screenWidth < 768;
const isLargeScreen = screenWidth >= 768;

export const responsiveScale = (size: number) => {
  if (isSmallScreen) return scale(size * 0.9);
  if (isMediumScreen) return scale(size);
  return scale(size * 1.1);
};

export const responsiveVerticalScale = (size: number) => {
  if (isSmallScreen) return verticalScale(size * 0.9);
  if (isMediumScreen) return verticalScale(size);
  return verticalScale(size * 1.1);
};

export const responsiveModerateScale = (size: number) => {
  if (isSmallScreen) return moderateScale(size * 0.9);
  if (isMediumScreen) return moderateScale(size);
  return moderateScale(size * 1.1);
};

export { isSmallScreen, isMediumScreen, isLargeScreen };

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A1E42",
    paddingHorizontal: responsiveScale(10),
    paddingTop: 0,
  },

  // ---------------------------------------------------------------------
  // Recherche
  // ---------------------------------------------------------------------
  searchWrapper: {
    position: "relative",
    zIndex: 1000,
  },
  searchContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: responsiveVerticalScale(0),
    marginBottom: responsiveVerticalScale(10),
    marginHorizontal: responsiveScale(10),
    position: "relative",
    maxWidth: isLargeScreen ? responsiveScale(400) : "100%",
    alignSelf: "center",
  },
  textInput: {
    flex: 1,
    height: responsiveVerticalScale(35),
    borderBottomColor: "#dddcdff7",
    borderBottomWidth: moderateScale(2),
    paddingLeft: responsiveScale(15),
    paddingRight: responsiveScale(45),
    color: "#dfdedcf7",
    fontSize: responsiveModerateScale(14),
    backgroundColor: "transparent",
    minWidth: responsiveScale(250),
    maxWidth: responsiveScale(350),
  },
  clearButton: {
    position: "absolute",
    right: responsiveScale(8),
    backgroundColor: "#ddd",
    borderRadius: responsiveScale(15),
    width: responsiveScale(15),
    height: responsiveScale(15),
    justifyContent: "center",
    alignItems: "center",
  },
  clearIcon: {
    color: "#4846468a",
  },
  searchSpinner: {
    position: "absolute",
    right: responsiveScale(8),
  },

  // ---------------------------------------------------------------------
  // Historique
  // ---------------------------------------------------------------------
  historyContainer: {
    backgroundColor: "#1a2d52",
    borderRadius: responsiveModerateScale(12),
    marginHorizontal: responsiveScale(10),
    marginTop: responsiveVerticalScale(5),
    padding: responsiveScale(12),
    maxHeight: responsiveVerticalScale(250),
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 8,
    width: "95%",
    alignSelf: "center",
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveVerticalScale(10),
    paddingBottom: responsiveVerticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: "#dfdedcf7",
  },
  historyTitle: {
    color: "#dfdedcf7",
    fontSize: responsiveModerateScale(14),
    fontWeight: "bold",
  },
  clearHistoryText: {
    color: "#ff6b6b",
    fontSize: responsiveModerateScale(12),
    fontWeight: "600",
  },
  historyList: {
    maxHeight: responsiveVerticalScale(180),
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: responsiveVerticalScale(10),
    borderBottomWidth: 0.5,
    // Hexadécimal valide (#RRGGBBAA) : même couleur à ~31 % d'opacité
    borderBottomColor: "#dfdedc50",
  },
  historyItemButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  historyIcon: {
    marginRight: responsiveScale(10),
  },
  historyItemText: {
    color: "#dfdedcf7",
    fontSize: responsiveModerateScale(13),
    flex: 1,
  },
  removeButton: {
    padding: responsiveScale(5),
  },

  // ---------------------------------------------------------------------
  // Corps / grille
  // ---------------------------------------------------------------------
  bodyContainer: {
    flex: 1,
    overflow: "hidden",
  },
  decoCircle1: {
    position: "absolute",
    top: -responsiveVerticalScale(80),
    right: -responsiveScale(60),
    width: responsiveScale(250),
    height: responsiveScale(250),
    borderRadius: responsiveScale(125),
    backgroundColor: "#3B82F6",
    opacity: 0.15,
  },
  decoCircle2: {
    position: "absolute",
    bottom: -responsiveVerticalScale(100),
    left: -responsiveScale(90),
    width: responsiveScale(260),
    height: responsiveScale(260),
    borderRadius: responsiveScale(130),
    backgroundColor: "#F59E0B",
    opacity: 0.1,
  },
  // Contenu du ScrollView : pas de flex:1 ni de alignContent
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: responsiveScale(15),
    paddingTop: responsiveVerticalScale(10),
    paddingBottom: responsiveVerticalScale(30),
  },
  // Conteneur du dernier bouton quand le nombre total est impair
  lastRowWrapper: {
    width: "100%",
    alignItems: "center",
  },

  // ---------------------------------------------------------------------
  // Boutons
  // ---------------------------------------------------------------------
  bookButton: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#dfdedcf7",
    borderRadius: responsiveModerateScale(12),
    width: "43%",
    minHeight: responsiveVerticalScale(80), // minHeight : s'adapte aux grandes polices
    marginBottom: responsiveVerticalScale(12), // espacement entre rangées
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: responsiveModerateScale(6),
    elevation: 5,
    borderColor: "#eb410e",
    borderLeftWidth: responsiveModerateScale(2),
    borderRightWidth: responsiveModerateScale(2),
  },
  bookButtonDisabled: {
    opacity: 0.5,
  },
  image: {
    width: responsiveScale(42),
    height: responsiveScale(42),
    resizeMode: "contain",
    marginBottom: responsiveVerticalScale(4),
  },
  imageWrapper: {
    borderRadius: responsiveModerateScale(25),
    backgroundColor: "transparent",
    shadowColor: "#13060249",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: responsiveModerateScale(4),
    elevation: 4,
  },
  bookButtonText: {
    fontSize: responsiveModerateScale(12),
    fontWeight: "bold",
    color: "#0A1E42",
    textAlign: "center",
    lineHeight: responsiveModerateScale(14),
    paddingHorizontal: responsiveScale(4),
    marginTop: responsiveVerticalScale(2), // remplace l'ancien "bottom"
  },
});