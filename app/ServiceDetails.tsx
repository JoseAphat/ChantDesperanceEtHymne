import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Animated,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { useAuth } from "@/hooks/useAuth";
import { setUserDoc, getUserCollection } from "@/services/firestoreSync";

// Les parties sont maintenant dynamiques : la clé est une simple chaîne.
type SectionKey = string;

interface Chant {
  id: string | number;
  title: string;
  lyrics: string;
  category: string;
  uniqueKey?: string;
  // Chant saisi à la main (absent de l'application)
  number?: string;
  custom?: boolean;
}

interface Service {
  id: string;
  name: string;
  createdAt: string;
  pinned?: boolean;
  reminderAt?: string | null;
  sections: Record<SectionKey, Chant[]>;
  // Ordre d'affichage des parties (absent = ordre par défaut des anciens cultes)
  sectionOrder?: SectionKey[];
  // Noms personnalisés des parties (absent = nom par défaut)
  sectionLabels?: Record<SectionKey, string>;
}

const keyFor = (c: Chant) => `${(c.category ?? "uncat").toLowerCase()}::${String(c.id)}`;

const STORAGE_KEY = "@notes_services";
const CLOUD_COLLECTION = "services";

// Couleurs
const COLORS = {
  primary: "#0A1E42",
  primaryDark: "#4F46E5",
  secondary: "#1E293B",
  background: "#F8FAFC",
  card: "#FFFFFF",
  text: "#1E293B",
  textLight: "#64748B",
  border: "#E2E8F0",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  gradientStart: "#667EEA",
  gradientEnd: "#764BA2",
};

// Parties historiques : utilisées uniquement pour les anciens cultes
// (les nouveaux cultes démarrent sans aucune partie).
const DEFAULT_KEYS: SectionKey[] = ["introduction", "partie1", "partie2", "partie3"];

const DEFAULT_LABELS: Record<string, string> = {
  introduction: "Introduction",
  partie1: "1ère Partie",
  partie2: "2ème Partie",
  partie3: "3ème Partie",
};

// Texte d'un chant saisi à la main (l'ancien champ "number" est conservé s'il existe déjà)
const customText = (c: Chant): string =>
  [c.number, c.title].filter((v) => !!v && String(v).trim()).join(" ");

// Liste ordonnée des parties d'un culte
const sectionKeys = (svc: Service): SectionKey[] =>
  svc.sectionOrder ?? [
    ...DEFAULT_KEYS,
    ...Object.keys(svc.sections ?? {}).filter((k) => !DEFAULT_KEYS.includes(k)),
  ];

// Nom affiché d'une partie
const labelFor = (svc: Service, key: SectionKey): string =>
  svc.sectionLabels?.[key] ?? DEFAULT_LABELS[key] ?? "Nouvelle partie";

// Forme comparable d'un nom de partie (casse, accents et espaces ignorés)
const normalizeName = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Nettoie la catégorie des chants saisis à la main (anciennes données)
const normalizeServices = (list: Service[]): Service[] =>
  list.map((s) => ({
    ...s,
    sections: Object.fromEntries(
      Object.entries(s.sections ?? {}).map(([k, chants]) => [
        k,
        chants.map((c) => (c.custom && c.category ? { ...c, category: "" } : c)),
      ])
    ),
  }));

export default function ServiceDetails() {
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const navigation = useNavigation();

  // Bottom sheet d'ajout : addTarget = null -> choix de la partie, sinon choix du mode
  const [sheetOpen, setSheetOpen] = useState(false);
  const [addTarget, setAddTarget] = useState<SectionKey | null>(null);

  // Réorganisation des chants d'une partie
  const [reorderingSection, setReorderingSection] = useState<SectionKey | null>(null);

  // Modal : ajout / édition d'une partie
  const [sectionModal, setSectionModal] = useState<
    { mode: "add" } | { mode: "edit"; key: SectionKey } | null
  >(null);
  const [sectionName, setSectionName] = useState("");

  // Modal : ajout / édition d'un chant saisi à la main
  const [manualModal, setManualModal] = useState<{
    section: SectionKey;
    editingKey?: string;
  } | null>(null);
  const [manualTitle, setManualTitle] = useState("");
  const [manualLyrics, setManualLyrics] = useState("");

  // Hauteur du clavier : le modal de saisie s'adapte pour que le texte reste visible
  const { height: windowHeight } = useWindowDimensions();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvt, (e) =>
      setKeyboardHeight(e.endCoordinates?.height ?? 0)
    );
    const hideSub = Keyboard.addListener(hideEvt, () => setKeyboardHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Espace réellement disponible au-dessus du clavier pour le modal de saisie
  const manualCardMaxHeight = Math.max(240, windowHeight - keyboardHeight - 48);
  const manualLyricsMaxHeight =
    keyboardHeight > 0
      ? Math.max(90, manualCardMaxHeight - 270)
      : verticalScale(260);

  const load = async () => {
    // 1) Affichage immédiat depuis le cache local.
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const localData: Service[] = raw ? JSON.parse(raw) : [];
      setServices(normalizeServices(localData));
    } catch (error) {
      console.error("Erreur chargement service (local):", error);
    } finally {
      setLoading(false);
    }

    // 2) Rafraîchissement cloud en arrière-plan, sans bloquer l'affichage.
    if (user) {
      getUserCollection<Service>(user.uid, CLOUD_COLLECTION)
        .then(async (cloudServices) => {
          const cleaned = normalizeServices(cloudServices);
          setServices(cleaned);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
        })
        .catch((error) =>
          console.error("Erreur rafraîchissement service (arrière-plan):", error)
        );
    }
  };

  useEffect(() => {
    navigation.setOptions({ headerShown: false, headerTitle: "" });
  }, [navigation]);

  useEffect(() => {
    load();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [user]));

  const service = useMemo(
    () => services.find((s) => s.id === String(serviceId)),
    [services, serviceId]
  );

  const saveService = async (next: Service) => {
    const list = services.map((s) => (s.id === next.id ? next : s));
    setServices(list);

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (error) {
      console.error("Erreur sauvegarde locale service:", error);
    }

    if (user) {
      setUserDoc(user.uid, CLOUD_COLLECTION, next.id, next).catch((error) =>
        console.error("Erreur sync service (arrière-plan):", error)
      );
    }
  };

  // ───────────────────────── Chants ─────────────────────────

  const removeChant = (section: SectionKey, uniqueKey: string) => {
    if (!service) return;

    const next: Service = {
      ...service,
      sections: {
        ...service.sections,
        [section]: (service.sections[section] ?? []).filter(
          (c) => (c.uniqueKey ?? keyFor(c)) !== uniqueKey
        ),
      },
    };
    saveService(next);
  };

  const moveChantInSection = (section: SectionKey, fromIndex: number, toIndex: number) => {
    if (!service) return;

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    const sectionChants = [...(service.sections[section] ?? [])];
    const [movedChant] = sectionChants.splice(fromIndex, 1);
    sectionChants.splice(toIndex, 0, movedChant);

    const next: Service = {
      ...service,
      sections: {
        ...service.sections,
        [section]: sectionChants,
      },
    };
    saveService(next);
  };

  const moveChantUp = (sectionKey: SectionKey, index: number) => {
    if (index > 0) moveChantInSection(sectionKey, index, index - 1);
  };

  const moveChantDown = (sectionKey: SectionKey, index: number) => {
    const chants = service?.sections[sectionKey] || [];
    if (index < chants.length - 1) moveChantInSection(sectionKey, index, index + 1);
  };

  // ───────────────────────── Bottom sheet ─────────────────────────

  const openAddSheet = (section?: SectionKey) => {
    setAddTarget(section ?? null);
    setSheetOpen(true);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setAddTarget(null);
  };

  // Sur iOS, il faut laisser le temps à la sheet de se fermer avant d'ouvrir un autre Modal.
  const afterSheetClosed = (fn: () => void) => {
    closeSheet();
    if (Platform.OS === "ios") setTimeout(fn, 350);
    else fn();
  };

  const openPickerForSection = (section: SectionKey) => {
    closeSheet();
    router.push({
      pathname: "./CategoryPicker",
      params: { fromNotes: "true", section, serviceId: String(serviceId) },
    });
  };

  // ───────────────────────── Parties ─────────────────────────

  const openSectionModal = (
    target: { mode: "add" } | { mode: "edit"; key: SectionKey }
  ) => {
    if (target.mode === "edit" && service) {
      setSectionName(labelFor(service, target.key));
    } else {
      setSectionName("");
    }
    setSectionModal(target);
  };

  const saveSectionModal = () => {
    if (!service || !sectionModal) return;

    const name = sectionName.trim();
    if (!name) {
      Alert.alert("Nom requis", "Veuillez saisir un nom pour la partie.");
      return;
    }

    // Deux parties d'un même culte ne peuvent pas porter le même nom
    // (en modification, on ignore la partie en cours d'édition).
    const editingKey = sectionModal.mode === "edit" ? sectionModal.key : null;
    const alreadyUsed = sectionKeys(service).some(
      (k) => k !== editingKey && normalizeName(labelFor(service, k)) === normalizeName(name)
    );
    if (alreadyUsed) {
      Alert.alert(
        "Nom déjà utilisé",
        "Une partie porte déjà ce nom dans ce culte. Veuillez en choisir un autre."
      );
      return;
    }

    if (sectionModal.mode === "add") {
      const key = `section_${Date.now()}`;
      saveService({
        ...service,
        sections: { ...service.sections, [key]: [] },
        sectionOrder: [...sectionKeys(service), key],
        sectionLabels: { ...(service.sectionLabels ?? {}), [key]: name },
      });
    } else {
      saveService({
        ...service,
        sectionLabels: { ...(service.sectionLabels ?? {}), [sectionModal.key]: name },
      });
    }
    setSectionModal(null);
    setSectionName("");
  };

  const deleteSection = (key: SectionKey) => {
    if (!service) return;

    const count = (service.sections[key] ?? []).length;
    const message =
      count > 0
        ? `Cette partie et ses ${count} chant${count > 1 ? "s" : ""} seront supprimés de ce culte.`
        : "Voulez-vous vraiment supprimer cette partie ?";

    Alert.alert(`Supprimer « ${labelFor(service, key)} »`, message, [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: () => {
          const { [key]: _removed, ...restSections } = service.sections;
          const labels = { ...(service.sectionLabels ?? {}) };
          delete labels[key];
          saveService({
            ...service,
            sections: restSections,
            sectionOrder: sectionKeys(service).filter((k) => k !== key),
            sectionLabels: labels,
          });
          if (reorderingSection === key) setReorderingSection(null);
          setSectionModal(null);
        },
      },
    ]);
  };

  const moveSection = (key: SectionKey, direction: -1 | 1) => {
    if (!service) return;

    const order = [...sectionKeys(service)];
    const from = order.indexOf(key);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= order.length) return;

    [order[from], order[to]] = [order[to], order[from]];
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    saveService({ ...service, sectionOrder: order });
  };

  // ───────────────────────── Chant saisi à la main ─────────────────────────

  const openManualModal = (section: SectionKey, chant?: Chant) => {
    setManualTitle(chant ? customText(chant) : "");
    setManualLyrics(chant?.lyrics ?? "");
    setManualModal({
      section,
      editingKey: chant ? chant.uniqueKey ?? keyFor(chant) : undefined,
    });
  };

  const closeManualModal = () => {
    setManualModal(null);
    setManualTitle("");
    setManualLyrics("");
  };

  const saveManualChant = () => {
    if (!service || !manualModal) return;

    // Titre obligatoire (l'utilisateur écrit lui-même le numéro et le titre),
    // paroles facultatives.
    const title = manualTitle.trim();
    const lyrics = manualLyrics.trim();
    if (!title) {
      Alert.alert("Titre requis", "Veuillez saisir le titre du chant.");
      return;
    }

    const current = service.sections[manualModal.section] ?? [];
    let nextList: Chant[];

    if (manualModal.editingKey) {
      nextList = current.map((c) => {
        if ((c.uniqueKey ?? keyFor(c)) !== manualModal.editingKey) return c;
        // On retire l'ancien champ "number" (s'il existe) : tout est dans le texte saisi
        const { number: _oldNumber, ...rest } = c;
        return { ...rest, title, lyrics };
      });
    } else {
      const id = `custom-${Date.now()}`;
      const chant: Chant = {
        id,
        title,
        lyrics,
        category: "", // vide : rien n'apparaît dans le partage pour ce chant
        custom: true,
        uniqueKey: `custom::${id}`,
      };
      nextList = [...current, chant];
    }

    saveService({
      ...service,
      sections: { ...service.sections, [manualModal.section]: nextList },
    });
    closeManualModal();
  };

  // ───────────────────────── États de chargement / erreur ─────────────────────────

  if (loading) {
    return (
      <View style={styles.center}>
        <View style={styles.loadingContainer}>
          <Ionicons name="musical-notes" size={48} color={COLORS.primary} />
          <Text style={styles.loadingText}>Chargement du service...</Text>
        </View>
      </View>
    );
  }

  if (!service) {
    return (
      <View style={styles.center}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={COLORS.error} />
          <Text style={styles.errorTitle}>Service introuvable</Text>
          <Text style={styles.errorText}>
            Le service que vous recherchez n'existe pas ou a été supprimé.
          </Text>
          <TouchableOpacity onPress={load} style={styles.retryButton}>
            <Ionicons name="refresh" size={20} color="#FFFFFF" />
            <Text style={styles.retryText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const orderedKeys = sectionKeys(service);

  const sectionsToRender: { key: SectionKey; data: Chant[] }[] = orderedKeys.map((k) => ({
    key: k,
    data: (service.sections[k] ?? []).map((c) => ({
      ...c,
      uniqueKey: c.uniqueKey ?? keyFor(c),
    })),
  }));

  const totalChants = sectionsToRender.reduce((total, s) => total + s.data.length, 0);

  // ───────────────────────── Composants de rendu ─────────────────────────

  const renderChantHeader = (chant: Chant, sectionKey: SectionKey) => (
    <View style={styles.chantHeader}>
      <TouchableOpacity
        onPress={() => chant.uniqueKey && removeChant(sectionKey, chant.uniqueKey)}
        style={styles.removeBtn}
      >
        <Ionicons name="trash-outline" size={18} color={COLORS.error} />
      </TouchableOpacity>

      {chant.custom && (
        <TouchableOpacity
          onPress={() => openManualModal(sectionKey, chant)}
          style={styles.removeBtn}
        >
          <Ionicons name="create-outline" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderChantBody = (
    chant: Chant,
    sectionKey: SectionKey,
    extra?: React.ReactNode
  ) => {
    // Chant saisi à la main : la page de détails lit les paroles depuis le stockage.
    // La modification se fait avec l'icône crayon de la carte.
    if (chant.custom) {
      return (
        <TouchableOpacity
          style={styles.chantBody}
          onPress={() =>
            router.push({
              pathname: "./ChantDetails",
              params: {
                id: String(chant.id),
                title: customText(chant),
                category: "",
                custom: "true",
                serviceId: String(serviceId),
              },
            })
          }
        >
          <Text style={styles.chantTitle} numberOfLines={2}>
            {customText(chant)}
          </Text>
          <Text style={styles.chantCategory} numberOfLines={1}>
            Hors de l'application
          </Text>
          {!!chant.lyrics && (
            <Text style={styles.chantLyrics} numberOfLines={2}>
              {chant.lyrics}
            </Text>
          )}
          {extra}
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={styles.chantBody}
        onPress={() =>
          router.push({
            pathname: "./ChantDetails",
            params: {
              id: String(chant.id),
              title: chant.title,
              category: chant.category,
            },
          })
        }
      >
        <Text style={styles.chantTitle} numberOfLines={1}>
          {chant.title}
        </Text>
        <Text style={styles.chantCategory} numberOfLines={1}>
          {chant.category}
        </Text>
        <Text style={styles.chantLyrics} numberOfLines={2}>
          {chant.lyrics}
        </Text>
        {extra}
      </TouchableOpacity>
    );
  };

  // Carte normale (grille)
  const StaticChantCard = ({ chant, sectionKey }: { chant: Chant; sectionKey: SectionKey }) => (
    <View style={styles.chantCard}>
      <View style={styles.chantContent}>
        {renderChantHeader(chant, sectionKey)}
        {renderChantBody(chant, sectionKey)}
      </View>
    </View>
  );

  // Carte en mode réorganisation (boutons haut / bas)
  const ReorderableChantCard = ({
    chant,
    index,
    sectionKey,
  }: {
    chant: Chant;
    index: number;
    sectionKey: SectionKey;
  }) => {
    const lastIndex = (service.sections[sectionKey]?.length || 0) - 1;

    return (
      <View style={styles.reorderChantCard}>
        <View style={styles.reorderControls}>
          <TouchableOpacity
            onPress={() => moveChantUp(sectionKey, index)}
            style={[styles.moveButton, index === 0 && styles.moveButtonDisabled]}
            disabled={index === 0}
          >
            <Ionicons
              name="chevron-up"
              size={16}
              color={index === 0 ? COLORS.border : COLORS.primary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => moveChantDown(sectionKey, index)}
            style={[styles.moveButton, index === lastIndex && styles.moveButtonDisabled]}
            disabled={index === lastIndex}
          >
            <Ionicons
              name="chevron-down"
              size={16}
              color={index === lastIndex ? COLORS.border : COLORS.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.reorderChantContent}>
          {renderChantHeader(chant, sectionKey)}
          {renderChantBody(
            chant,
            sectionKey,
            <View style={styles.positionBadge}>
              <Text style={styles.positionText}>Position: {index + 1}</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const SectionHeader = ({
    sectionKey,
    chantCount,
    isReordering,
  }: {
    sectionKey: SectionKey;
    chantCount: number;
    isReordering: boolean;
  }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleContainer}>
        <Text style={styles.sectionTitle} numberOfLines={1}>
          {labelFor(service, sectionKey)}
        </Text>
        <View style={styles.chip}>
          <Text style={styles.chipText}>{chantCount}</Text>
        </View>

        {isReordering && (
          <View style={styles.reorderingBadge}>
            <Ionicons name="swap-vertical" size={12} color="#FFFFFF" />
          </View>
        )}
      </View>

      <View style={styles.sectionActions}>
        {!isReordering ? (
          <>
            {/* Modifier la partie (nom, ordre, suppression) */}
            <TouchableOpacity
              onPress={() => openSectionModal({ mode: "edit", key: sectionKey })}
              style={styles.reorderButton}
            >
              <Ionicons name="create-outline" size={20} color={COLORS.primary} />
            </TouchableOpacity>

            {/* Supprimer la partie avec tout son contenu */}
            <TouchableOpacity
              onPress={() => deleteSection(sectionKey)}
              style={styles.reorderButton}
            >
              <Ionicons name="trash-outline" size={20} color={COLORS.error} />
            </TouchableOpacity>

            {/* Réorganiser les chants */}
            <TouchableOpacity
              onPress={() => setReorderingSection(sectionKey)}
              style={styles.reorderButton}
            >
              <Ionicons name="swap-vertical" size={20} color={COLORS.primary} />
            </TouchableOpacity>

            {/* Ajouter un chant (choix : application ou saisie manuelle) */}
            <TouchableOpacity
              onPress={() => openAddSheet(sectionKey)}
              style={styles.addSectionButton}
            >
              <Ionicons name="add-circle" size={24} color={COLORS.primary} />
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            onPress={() => setReorderingSection(null)}
            style={styles.cancelReorderButton}
          >
            <Text style={styles.cancelReorderText}>Ok</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const editedKey = sectionModal?.mode === "edit" ? sectionModal.key : null;
  const editedIndex = editedKey ? orderedKeys.indexOf(editedKey) : -1;

  // ───────────────────────── Rendu ─────────────────────────

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerBackground} />
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.title} numberOfLines={1}>{service.name}</Text>
          <View style={styles.headerMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color="#FFFFFF" />
              <Text style={styles.metaText}>
                {new Date(service.createdAt).toLocaleDateString("fr-FR")}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="musical-notes-outline" size={14} color="#FFFFFF" />
              <Text style={styles.metaText}>
                {totalChants} chant{totalChants > 1 ? "s" : ""}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity onPress={() => openAddSheet()} style={styles.headerAddButton}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <FlatList
        data={sectionsToRender}
        keyExtractor={(it) => it.key}
        showsVerticalScrollIndicator={false}
        // Culte sans aucune partie : on invite l'utilisateur à créer la sienne
        ListEmptyComponent={
          <View style={[styles.emptySection, styles.noSections]}>
            <Ionicons name="albums-outline" size={32} color={COLORS.border} />
            <Text style={styles.emptyText}>
              Aucune partie. Créez votre première partie pour commencer.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.sectionCard}>
            <SectionHeader
              sectionKey={item.key}
              chantCount={item.data.length}
              isReordering={reorderingSection === item.key}
            />

            {item.data.length === 0 ? (
              <View style={styles.emptySection}>
                <Ionicons name="musical-notes-outline" size={32} color={COLORS.border} />
                <Text style={styles.emptyText}>Aucun chant dans cette partie</Text>
                <TouchableOpacity
                  onPress={() => openAddSheet(item.key)}
                  style={styles.emptyButton}
                >
                  <Text style={styles.emptyButtonText}>Ajouter un chant</Text>
                </TouchableOpacity>
              </View>
            ) : reorderingSection === item.key ? (
              // Mode réorganisation avec boutons
              <View style={styles.reorderList}>
                {item.data.map((chant, index) => (
                  <ReorderableChantCard
                    key={chant.uniqueKey}
                    chant={chant}
                    index={index}
                    sectionKey={item.key}
                  />
                ))}
              </View>
            ) : (
              // Mode normal (grille)
              <View style={styles.chantsGrid}>
                {item.data.map((chant) => (
                  <StaticChantCard
                    key={chant.uniqueKey}
                    chant={chant}
                    sectionKey={item.key}
                  />
                ))}
              </View>
            )}
          </View>
        )}
        ListFooterComponent={
          <TouchableOpacity
            onPress={() => openSectionModal({ mode: "add" })}
            style={styles.addPartButton}
          >
            <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
            <Text style={styles.addPartText}>Ajouter une partie</Text>
          </TouchableOpacity>
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={() => openAddSheet()}>
        <Ionicons name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Bottom Sheet : 1) choix de la partie  2) choix du mode d'ajout */}
      <Modal transparent visible={sheetOpen} animationType="slide" onRequestClose={closeSheet}>
        <Pressable style={styles.backdrop} onPress={closeSheet}>
          <Pressable style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>Ajouter un chant</Text>
              <Text style={styles.sheetSubtitle}>
                {addTarget ? labelFor(service, addTarget) : "Choisissez une partie"}
              </Text>
            </View>

            <ScrollView
              style={styles.sheetScroll}
              contentContainerStyle={styles.sheetContent}
              showsVerticalScrollIndicator={false}
            >
              {addTarget === null ? (
                <>
                  {orderedKeys.map((sec) => {
                    const count = (service.sections[sec] ?? []).length;
                    return (
                      <TouchableOpacity
                        key={sec}
                        style={styles.sheetItem}
                        onPress={() => setAddTarget(sec)}
                      >
                        <View style={styles.sheetItemContent}>
                          <Text style={styles.sheetItemText}>{labelFor(service, sec)}</Text>
                          <Text style={styles.sheetItemCount}>
                            {count} chant{count > 1 ? "s" : ""}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
                      </TouchableOpacity>
                    );
                  })}

                  <TouchableOpacity
                    style={[styles.sheetItem, styles.sheetItemLast]}
                    onPress={() => afterSheetClosed(() => openSectionModal({ mode: "add" }))}
                  >
                    <View style={styles.sheetIcon}>
                      <Ionicons name="add" size={20} color={COLORS.primary} />
                    </View>
                    <View style={styles.sheetItemContent}>
                      <Text style={styles.sheetItemText}>Nouvelle partie</Text>
                    </View>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity
                    style={styles.sheetItem}
                    onPress={() => openPickerForSection(addTarget)}
                  >
                    <View style={styles.sheetIcon}>
                      <Ionicons name="library-outline" size={20} color={COLORS.primary} />
                    </View>
                    <View style={styles.sheetItemContent}>
                      <Text style={styles.sheetItemText}>Choisir dans l'application</Text>
                      <Text style={styles.sheetItemCount}>
                        Sélectionner parmi les chants existants
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.sheetItem}
                    onPress={() => afterSheetClosed(() => openManualModal(addTarget))}
                  >
                    <View style={styles.sheetIcon}>
                      <Ionicons name="create-outline" size={20} color={COLORS.primary} />
                    </View>
                    <View style={styles.sheetItemContent}>
                      <Text style={styles.sheetItemText}>Saisir un chant</Text>
                      <Text style={styles.sheetItemCount}>
                        Écrire le titre et les paroles du chant
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.sheetItem, styles.sheetItemLast]}
                    onPress={() => setAddTarget(null)}
                  >
                    <View style={styles.sheetIcon}>
                      <Ionicons name="arrow-back" size={20} color={COLORS.textLight} />
                    </View>
                    <View style={styles.sheetItemContent}>
                      <Text style={styles.sheetItemText}>Changer de partie</Text>
                    </View>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal : ajouter / modifier une partie */}
      <Modal
        visible={!!sectionModal}
        transparent
        animationType="fade"
        onRequestClose={() => setSectionModal(null)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setSectionModal(null)}>
            <Pressable style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {sectionModal?.mode === "add" ? "Nouvelle partie" : "Modifier la partie"}
                </Text>
                <View style={styles.modalIcon}>
                  <Ionicons
                    name={sectionModal?.mode === "add" ? "add-circle" : "create-outline"}
                    size={24}
                    color={COLORS.primary}
                  />
                </View>
              </View>

              <TextInput
                placeholder="Entrer le nom de la partie"
                placeholderTextColor={COLORS.textLight}
                value={sectionName}
                autoCapitalize="words"
                onChangeText={setSectionName}
                style={styles.input}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={saveSectionModal}
              />

              {editedKey && (
                <View style={styles.sectionToolsRow}>
                  <TouchableOpacity
                    style={[styles.toolButton, editedIndex <= 0 && styles.moveButtonDisabled]}
                    disabled={editedIndex <= 0}
                    onPress={() => moveSection(editedKey, -1)}
                  >
                    <Ionicons name="arrow-up" size={16} color={COLORS.primary} />
                    <Text style={styles.toolButtonText}>Monter</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.toolButton,
                      editedIndex >= orderedKeys.length - 1 && styles.moveButtonDisabled,
                    ]}
                    disabled={editedIndex >= orderedKeys.length - 1}
                    onPress={() => moveSection(editedKey, 1)}
                  >
                    <Ionicons name="arrow-down" size={16} color={COLORS.primary} />
                    <Text style={styles.toolButtonText}>Descendre</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.toolButton, styles.toolButtonDanger]}
                    onPress={() => deleteSection(editedKey)}
                  >
                    <Ionicons name="trash-outline" size={16} color={COLORS.error} />
                    <Text style={[styles.toolButtonText, { color: COLORS.error }]}>
                      Supprimer
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.modalRow}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setSectionModal(null)}
                >
                  <Text style={styles.cancelText}>Annuler</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={saveSectionModal}
                >
                  <Text style={styles.confirmText}>
                    {sectionModal?.mode === "add" ? "Créer" : "Enregistrer"}
                  </Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal : saisir / modifier un chant à la main (titre + paroles) */}
      <Modal
        visible={!!manualModal}
        transparent
        animationType="fade"
        onRequestClose={closeManualModal}
      >
        <View style={{ flex: 1 }}>
          <Pressable
            style={[
              styles.modalBackdrop,
              { paddingTop: scale(24), paddingBottom: keyboardHeight + scale(24) },
            ]}
            onPress={closeManualModal}
          >
            <Pressable style={[styles.modalCard, { maxHeight: manualCardMaxHeight }]}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>
                    {manualModal?.editingKey ? "Modifier le chant" : "Saisir un chant"}
                  </Text>
                  {!!manualModal && (
                    <Text style={styles.modalSubtitle}>
                      {labelFor(service, manualModal.section)}
                    </Text>
                  )}
                </View>
                <View style={styles.modalIcon}>
                  <Ionicons name="musical-notes" size={24} color={COLORS.primary} />
                </View>
              </View>

              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.inputLabel}>Titre du chant</Text>
                <TextInput
                  placeholder="Ex: Ma seule fondation"
                  placeholderTextColor={COLORS.textLight}
                  value={manualTitle}
                  onChangeText={setManualTitle}
                  style={styles.input}
                  autoFocus
                  returnKeyType="next"
                />

                <Text style={[styles.inputLabel, { marginTop: verticalScale(14) }]}>
                  Paroles (facultatif)
                </Text>
                <TextInput
                  placeholder="Écrivez ou collez les paroles ici..."
                  placeholderTextColor={COLORS.textLight}
                  value={manualLyrics}
                  onChangeText={setManualLyrics}
                  style={[
                    styles.input,
                    styles.lyricsInput,
                    {
                      maxHeight: manualLyricsMaxHeight,
                      minHeight: Math.min(verticalScale(160), manualLyricsMaxHeight),
                    },
                  ]}
                  multiline
                  textAlignVertical="top"
                />
              </ScrollView>

              <View style={styles.modalRow}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={closeManualModal}
                >
                  <Text style={styles.cancelText}>Annuler</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={saveManualChant}
                >
                  <Text style={styles.confirmText}>
                    {manualModal?.editingKey ? "Enregistrer" : "Ajouter"}
                  </Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </View>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  loadingContainer: {
    alignItems: "center",
    padding: scale(24),
  },

  loadingText: {
    marginTop: verticalScale(12),
    fontSize: moderateScale(16),
    color: COLORS.textLight,
    fontWeight: "600",
  },

  errorContainer: {
    alignItems: "center",
    padding: scale(24),
    maxWidth: scale(280),
  },

  errorTitle: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: COLORS.text,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },

  errorText: {
    fontSize: moderateScale(14),
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(24),
  },

  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(12),
    borderRadius: scale(12),
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: verticalScale(4) },
    shadowOpacity: 0.3,
    shadowRadius: scale(8),
    elevation: 4,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginLeft: scale(8),
    fontSize: moderateScale(14),
  },

  header: {
    backgroundColor: COLORS.primary,
    paddingTop: verticalScale(60),
    paddingBottom: verticalScale(20),
    paddingHorizontal: scale(16),
    flexDirection: "row",
    alignItems: "center",
  },

  headerBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.primary,
  },

  backButton: {
    padding: scale(8),
    marginRight: scale(8),
  },

  headerContent: {
    flex: 1,
  },

  title: {
    fontSize: moderateScale(20),
    fontWeight: "500",
    color: "#FFFFFF",
    marginBottom: verticalScale(4),
  },

  headerMeta: {
    flexDirection: "row",
    alignItems: "center",
  },

  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: scale(16),
  },

  metaText: {
    fontSize: moderateScale(12),
    color: "#FFFFFF",
    opacity: 0.9,
    marginLeft: scale(4),
  },

  headerAddButton: {
    padding: scale(8),
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: scale(8),
  },

  listContent: {
    padding: scale(16),
    paddingBottom: verticalScale(100),
  },

  sectionCard: {
    backgroundColor: COLORS.card,
    borderRadius: scale(16),
    padding: scale(16),
    marginBottom: verticalScale(16),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: verticalScale(2) },
    shadowOpacity: 0.1,
    shadowRadius: scale(8),
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(12),
  },

  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: scale(8),
  },

  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: COLORS.text,
    flexShrink: 1,
  },

  chip: {
    backgroundColor: COLORS.background,
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: scale(12),
    marginLeft: scale(8),
  },

  chipText: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: COLORS.primary,
  },

  reorderingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.secondary,
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(3),
    borderRadius: scale(10),
    marginLeft: scale(8),
  },

  sectionActions: {
    flexDirection: "row",
    alignItems: "center",
  },

  reorderButton: {
    padding: scale(6),
    marginRight: scale(4),
  },

  addSectionButton: {
    padding: scale(4),
  },

  cancelReorderButton: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    backgroundColor: COLORS.background,
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  cancelReorderText: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: COLORS.error,
  },

  emptySection: {
    alignItems: "center",
    padding: scale(24),
    backgroundColor: `${COLORS.primary}08`,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: `${COLORS.primary}15`,
    borderStyle: "dashed",
  },

  // Culte sans aucune partie (état vide de la liste)
  noSections: {
    marginBottom: verticalScale(16),
  },

  emptyText: {
    fontSize: moderateScale(14),
    color: COLORS.textLight,
    marginTop: verticalScale(8),
    marginBottom: verticalScale(12),
    textAlign: "center",
  },

  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    borderRadius: scale(8),
  },

  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: moderateScale(12),
    fontWeight: "600",
  },

  addPartButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(14),
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: `${COLORS.primary}30`,
    borderStyle: "dashed",
    backgroundColor: `${COLORS.primary}08`,
  },

  addPartText: {
    marginLeft: scale(8),
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: COLORS.primary,
  },

  // Mode réorganisation
  reorderList: {
    marginHorizontal: scale(-4),
  },

  reorderChantCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: scale(12),
    marginBottom: verticalScale(8),
    padding: scale(8),
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  reorderControls: {
    marginRight: scale(8),
    justifyContent: "space-between",
    height: scale(60),
  },

  moveButton: {
    width: scale(32),
    height: scale(28),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: scale(6),
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  moveButtonDisabled: {
    opacity: 0.5,
  },

  reorderChantContent: {
    flex: 1,
  },

  chantsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: scale(-4),
  },

  chantCard: {
    width: "48%",
    marginHorizontal: "1%",
    marginBottom: verticalScale(8),
  },

  chantContent: {
    backgroundColor: COLORS.background,
    borderRadius: scale(12),
    padding: scale(12),
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  chantHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: verticalScale(8),
  },

  removeBtn: {
    padding: scale(4),
    zIndex: 10,
  },

  chantBody: {
    flex: 1,
  },

  chantTitle: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: verticalScale(2),
  },

  chantCategory: {
    fontSize: moderateScale(9),
    color: COLORS.primary,
    fontWeight: "300",
    marginBottom: verticalScale(2),
  },

  chantLyrics: {
    fontSize: moderateScale(11),
    color: COLORS.textLight,
    lineHeight: moderateScale(14),
  },

  positionBadge: {
    marginTop: verticalScale(4),
    backgroundColor: `${COLORS.primary}15`,
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(2),
    borderRadius: scale(4),
    alignSelf: "flex-start",
  },

  positionText: {
    fontSize: moderateScale(9),
    fontWeight: "600",
    color: COLORS.primary,
  },

  fab: {
    position: "absolute",
    right: scale(16),
    bottom: verticalScale(24),
    backgroundColor: COLORS.primary,
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: verticalScale(8) },
    shadowOpacity: 0.3,
    shadowRadius: scale(16),
    elevation: 8,
  },

  // Bottom sheet
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  sheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    maxHeight: "80%",
  },

  sheetHeader: {
    padding: scale(24),
    paddingBottom: verticalScale(16),
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  sheetHandle: {
    width: scale(40),
    height: verticalScale(4),
    backgroundColor: COLORS.border,
    borderRadius: scale(2),
    marginBottom: verticalScale(16),
  },

  sheetTitle: {
    fontSize: moderateScale(20),
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: verticalScale(4),
  },

  sheetSubtitle: {
    fontSize: moderateScale(14),
    color: COLORS.textLight,
  },

  sheetScroll: {
    flexGrow: 0,
  },

  sheetContent: {
    padding: scale(16),
    paddingBottom: verticalScale(24),
  },

  sheetItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  sheetItemLast: {
    borderBottomWidth: 0,
  },

  sheetIcon: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(10),
    backgroundColor: `${COLORS.primary}10`,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },

  sheetItemContent: {
    flex: 1,
  },

  sheetItemText: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: verticalScale(2),
  },

  sheetItemCount: {
    fontSize: moderateScale(12),
    color: COLORS.textLight,
  },

  // Modals (parties / chant manuel)
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: scale(24),
  },

  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: scale(20),
    padding: scale(24),
    maxHeight: "90%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: verticalScale(8) },
    shadowOpacity: 0.2,
    shadowRadius: scale(16),
    elevation: 8,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(16),
  },

  modalTitle: {
    fontSize: moderateScale(17),
    fontWeight: "700",
    color: COLORS.text,
    flex: 1,
  },

  modalSubtitle: {
    fontSize: moderateScale(12),
    color: COLORS.textLight,
    marginTop: verticalScale(2),
  },

  modalIcon: {
    backgroundColor: `${COLORS.primary}15`,
    padding: scale(8),
    borderRadius: scale(10),
  },

  inputLabel: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: COLORS.textLight,
    marginBottom: verticalScale(6),
  },

  input: {
    backgroundColor: COLORS.background,
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    fontSize: moderateScale(13),
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  lyricsInput: {
    minHeight: verticalScale(160),
    maxHeight: verticalScale(260),
  },

  sectionToolsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(14),
    gap: scale(8),
  },

  toolButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(8),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },

  toolButtonDanger: {
    borderColor: `${COLORS.error}40`,
  },

  toolButtonText: {
    marginLeft: scale(4),
    fontSize: moderateScale(11),
    fontWeight: "600",
    color: COLORS.primary,
  },

  modalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: verticalScale(20),
    gap: scale(12),
  },

  modalButton: {
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(12),
    borderRadius: scale(10),
    minWidth: scale(80),
    alignItems: "center",
  },

  cancelButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  confirmButton: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: verticalScale(2) },
    shadowOpacity: 0.3,
    shadowRadius: scale(4),
    elevation: 2,
  },

  cancelText: {
    color: COLORS.text,
    fontWeight: "600",
    fontSize: moderateScale(14),
  },

  confirmText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: moderateScale(14),
  },
});