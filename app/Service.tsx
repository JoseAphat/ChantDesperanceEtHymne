import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  Alert,
  Animated,
  FlatList,
  Modal,
  Platform,
  Pressable,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import AddRewarded from '../components/AddRewarded';
import RewardedCreateButton from '../components/RewardedCreateButton';
import { useAuth } from "@/hooks/useAuth";
import { deleteUserDoc, getUserCollection, setUserDoc } from "@/services/firestoreSync";

// 🔹 Types
// Les parties sont dynamiques : la clé est une simple chaîne.
// Les 4 parties d'origine gardent leurs clés historiques (compatibilité avec les anciens cultes).
type SectionKey = string;
interface Chant { 
  id: string | number; 
  title: string; 
  lyrics: string; 
  category: string; 
  author: string;
  custom?: boolean;
}
interface Service {
  id: string;
  name: string;
  createdAt: string;
  pinned?: boolean;
  sections: Record<SectionKey, Chant[]>;
  // Ordre d'affichage des parties (absent = ordre par défaut des anciens cultes)
  sectionOrder?: SectionKey[];
  // Noms personnalisés des parties (absent = nom par défaut)
  sectionLabels?: Record<SectionKey, string>;
}

// 🔹 Clé de stockage
const STORAGE_KEY = "@notes_services";
const CLOUD_COLLECTION = "services";

// 🔹 Parties historiques (uniquement pour les anciens cultes)
const DEFAULT_KEYS: SectionKey[] = ["introduction", "partie1", "partie2", "partie3"];

const DEFAULT_LABELS: Record<string, string> = {
  introduction: "Introduction",
  partie1: "1ère Partie",
  partie2: "2ème Partie",
  partie3: "3ème Partie",
};

// Liste ordonnée des parties d'un culte
const sectionKeys = (svc: Service): SectionKey[] =>
  svc.sectionOrder ?? [
    ...DEFAULT_KEYS,
    ...Object.keys(svc.sections ?? {}).filter((k) => !DEFAULT_KEYS.includes(k)),
  ];

// Nom affiché d'une partie
const labelFor = (svc: Service, key: SectionKey): string =>
  svc.sectionLabels?.[key] ?? DEFAULT_LABELS[key] ?? "Nouvelle partie";

// Forme comparable d'un nom (casse, accents et espaces multiples ignorés)
const normalizeName = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// 🔹 Couleurs modernes
const COLORS = {
  primary: "#0A1E42",
  primaryDark: "#4F46E5",
  secondary: "#EC4899",
  background: "#F8FAFC",
  card: "#FFFFFF",
  text: "#1E293B",
  textLight: "#64748B",
  border: "#E2E8F0",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  gradientStart: "#667EEA",
  gradientEnd: "#0A1E42",
};

const Culte: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editName, setEditName] = useState("");
  const fadeAnim = useState(new Animated.Value(0))[0];

  // Fonction pour ouvrir le modal de création après l'annonce
  const handleOpenCreateModal = () => {
    setShowAdd(true);
  };

  // Configuration du header
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitleAlign: "center",
      headerStyle: {
        height: 200 + (Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 0),
        backgroundColor: "#0A1E42",
        elevation: 0,
        shadowOpacity: 0,
      },
      headerTitle: () => (
        <View
          style={{
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingTop: 60,
            paddingBottom: 40,
          }}
        >
          <Text style={{ color: "white", fontSize: 17, fontWeight: "bold" }}>
           Mes cultes
          </Text>
          <Text style={{ color: "rgba(255,255,255,0.8)", marginTop: 6, fontSize: 12 }}>
            {services.length} culte{services.length > 1 ? "s" : ""}
          </Text>
        </View>
      ),
      headerLeft: () => (
        <View style={{ marginLeft: 10, marginTop: 20 }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
        </View>
      ),
      headerRight: () => (
        <View style={{ marginRight: 12, marginTop: 20 }}>
          <RewardedCreateButton
            onAdWatched={handleOpenCreateModal}
            style={{
              padding: 8,
              borderRadius: 10,
              backgroundColor: "rgba(255,255,255,0.12)",
            }}
          />
        </View>
      ),
      headerRightContainerStyle: { paddingRight: 4 },
      headerLeftContainerStyle: { paddingLeft: 4 },
    });
  }, [navigation, services.length]);

  // Animation d'entrée
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  // Chargement initial (et à chaque changement d'état de connexion)
  useEffect(() => {
    loadServices();
  }, [user]);

  const loadServices = async () => {
    // 1) Affichage immédiat depuis le cache local.
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const localData: Service[] = raw ? JSON.parse(raw) : [];
      setServices(localData);
    } catch (e) {
      console.error("Erreur chargement cultes (local):", e);
    } finally {
      setLoading(false);
    }

    // 2) Rafraîchissement cloud en arrière-plan, sans bloquer l'affichage.
    if (user) {
      getUserCollection<Service>(user.uid, CLOUD_COLLECTION)
        .then(async (cloudServices) => {
          setServices(cloudServices);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cloudServices));
        })
        .catch((e) =>
          console.error("Erreur rafraîchissement cultes (arrière-plan):", e)
        );
    }
  };

  // Recharge quand l'écran reprend le focus
  useFocusEffect(
    React.useCallback(() => {
      loadServices();
    }, [user])
  );

  const save = async (next: Service[]) => {
    const previous = services;
    setServices(next);

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      console.error("Erreur sauvegarde locale cultes:", e);
    }

    if (user) {
      // Synchronisation cloud en arrière-plan : ne bloque jamais l'action.
      const removedIds = previous
        .map((s) => s.id)
        .filter((id) => !next.some((s) => s.id === id));

      Promise.all([
        ...removedIds.map((id) => deleteUserDoc(user.uid, CLOUD_COLLECTION, id)),
        ...next.map((s) => setUserDoc(user.uid, CLOUD_COLLECTION, s.id, s)),
      ]).catch((e) => console.error("Erreur sync cultes (arrière-plan):", e));
    }
  };

  // Un autre culte porte-t-il déjà ce nom ? (excludeId = culte en cours de modification)
  const isNameTaken = (name: string, excludeId?: string) =>
    services.some(
      (s) => s.id !== excludeId && normalizeName(s.name) === normalizeName(name)
    );

  const showDuplicateAlert = () =>
    Alert.alert(
      "Nom déjà utilisé",
      "Un culte porte déjà ce nom. Veuillez en choisir un autre."
    );

  const createService = async () => {
    const name = newName.trim();
    if (!name) {
      Alert.alert("Nom requis", "Veuillez saisir un nom pour le culte.");
      return;
    }
    if (isNameTaken(name)) {
      showDuplicateAlert();
      return;
    }
    const now = new Date().toISOString();
    const id = `${Date.now()}`;
    // Aucune partie par défaut : l'utilisateur crée ses propres parties.
    const service: Service = {
      id,
      name,
      createdAt: now,
      pinned: false,
      sections: {},
      sectionOrder: [],
      sectionLabels: {},
    };
    await save([service, ...services]);
    setShowAdd(false);
    setNewName("");
    router.push({ pathname: "./ServiceDetails", params: { serviceId: id } });
  };

  const editServiceName = async () => {
    if (!editingService || !editName.trim()) {
      Alert.alert("Nom requis", "Veuillez saisir un nom pour le culte.");
      return;
    }
    if (isNameTaken(editName, editingService.id)) {
      showDuplicateAlert();
      return;
    }

    const next = services.map((s) =>
      s.id === editingService.id ? { ...s, name: editName.trim() } : s
    );
    
    await save(next);
    setEditingService(null);
    setEditName("");
  };

  const startEditing = (service: Service) => {
    setEditingService(service);
    setEditName(service.name);
  };

  const deleteService = (id: string) => {
    Alert.alert("Supprimer", "Voulez-vous vraiment supprimer ce culte ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          const next = services.filter((s) => s.id !== id);
          await save(next);
        },
      },
    ]);
  };

  const togglePin = async (id: string) => {
    const next = services.map((s) =>
      s.id === id ? { ...s, pinned: !s.pinned } : s
    );
    await save(next);
  };

  const shareService = async (service: Service) => {
    const fmt = (arr: Chant[]) =>
      arr.length
        ? arr
            .map((c) => {
              // Chant saisi à la main : titre, puis paroles si elles existent
              if (c.custom) return c.lyrics ? `# ${c.title}\n${c.lyrics}` : `# ${c.title}`;

              const head = c.title.substring(0, 4);
              const rest = c.title.substring(4);
              const cat = c.category ? `  ${c.category}` : "";
              return `# ${head}${cat} \n ${rest}`;
            })
            .join("\n\n")
        : "—";

    // Parties dynamiques : on suit l'ordre et les noms choisis par l'utilisateur.
    const body = sectionKeys(service)
      .map((k) => `${labelFor(service, k)}:\n${fmt(service.sections[k] ?? [])}`)
      .join("\n\n");

    const text =
      `Service: ${service.name}\n` +
      `Créé le: ${new Date(service.createdAt).toLocaleString()}\n\n` +
      (body ? `${body}\n` : "Aucune partie.\n");

    try {
      await Share.share({ message: text });
    } catch (e) {
      Alert.alert("Erreur", "Impossible de partager ce culte.");
    }
  };

  const getChantCount = (service: Service) => {
    return Object.values(service.sections ?? {}).reduce(
      (total, section) => total + (section?.length ?? 0),
      0
    );
  };

  const sorted = useMemo(() => {
    return [...services].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [services]);

  const ServiceCard = ({ item, index }: { item: Service; index: number }) => {
    const scaleAnim = useState(new Animated.Value(0.9))[0];
    
    useEffect(() => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    }, []);

    return (
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.cardHeader}>
          <View style={styles.cardContent}>
            <View style={styles.titleRow}>
              <Text style={styles.serviceName} numberOfLines={1}>
                {item.name}
              </Text>
              {item.pinned && (
                <View style={styles.pinBadge}>
                  <Ionicons name="bookmark" size={12} color="#FFFFFF" />
                </View>
              )}
            </View>
            
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={12} color={COLORS.textLight} />
                <Text style={styles.metaText}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
              
              <View style={styles.metaItem}>
                <Ionicons name="musical-notes-outline" size={12} color={COLORS.textLight} />
                <Text style={styles.metaText}>{getChantCount(item)} chant(s)</Text>
              </View>
            </View>
          </View>

          <View style={styles.actionsColumn}>
            {/* Bouton avec annonce pour ouvrir ServiceDetails */}
            <AddRewarded
              serviceId={item.id}
              style={[styles.actionBtn, styles.primaryAction]}
            />

            {/* Bouton partage */}
            <TouchableOpacity onPress={() => shareService(item)} style={styles.actionBtn}>
              <Ionicons name="share-social-outline" size={18} color="#0A1E42"/>
            </TouchableOpacity>

            {/* Bouton d'édition */}
            <TouchableOpacity onPress={() => startEditing(item)} style={styles.actionBtn}>
              <Ionicons name="create-outline" size={18} color={COLORS.primary} />
            </TouchableOpacity>

            {/* Bouton épingler */}
            <TouchableOpacity onPress={() => togglePin(item.id)} style={styles.actionBtn}>
              <Ionicons 
                name={item.pinned ? "bookmark" : "bookmark-outline"} 
                size={18} 
                color={item.pinned ? COLORS.secondary : COLORS.textLight} 
              />
            </TouchableOpacity>

            {/* Bouton supprimer */}
            <TouchableOpacity onPress={() => deleteService(item.id)} style={styles.actionBtn}>
              <Ionicons name="trash-outline" size={18} color={COLORS.error} />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyState}>
                <Ionicons name="musical-notes-outline" size={64} color={COLORS.border} />
                <Text style={styles.emptyTitle}>Aucun culte</Text>
                <Text style={styles.emptyText}>
                  Créez votre premier culte, organisez les chants.
                </Text>
                {/* Bouton avec annonce dans l'état vide (aucun culte) */}
                <RewardedCreateButton
                  onAdWatched={handleOpenCreateModal}
                  style={styles.emptyButton}
                />
              </View>
            ) : null
          }
          renderItem={({ item, index }) => <ServiceCard item={item} index={index} />}
          contentContainerStyle={styles.listContent}
        />

        {/* Modal ajout service */}
        <Modal visible={showAdd} transparent animationType="none" onRequestClose={() => setShowAdd(false)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowAdd(false)}>
            <Pressable style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Nouveau culte</Text>
                <View style={styles.modalIcon}>
                  <Ionicons name="add-circle" size={24} color={COLORS.primary} />
                </View>
              </View>
              
              <TextInput
                placeholder="Nom du culte"
                placeholderTextColor={COLORS.textLight}
                value={newName}
                onChangeText={setNewName}
                style={styles.input}
                autoCapitalize="words"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={createService}
              />
              
              <View style={styles.modalRow}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]} 
                  onPress={() => setShowAdd(false)}
                >
                  <Text style={styles.cancelText}>Annuler</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.confirmButton]} 
                  onPress={createService}
                >
                  <Text style={styles.confirmText}>Créer</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        {/* Modal édition nom du culte */}
        <Modal visible={!!editingService} transparent animationType="none" onRequestClose={() => setEditingService(null)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setEditingService(null)}>
            <Pressable style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Modifier le nom</Text>
                <View style={styles.modalIcon}>
                  <Ionicons name="create-outline" size={24} color={COLORS.primary} />
                </View>
              </View>
              
              <TextInput
                placeholder="Nouveau nom du culte"
                placeholderTextColor={COLORS.textLight}
                value={editName}
                onChangeText={setEditName}
                style={styles.input}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={editServiceName}
              />
              
              <View style={styles.modalRow}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]} 
                  onPress={() => setEditingService(null)}
                >
                  <Text style={styles.cancelText}>Annuler</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.confirmButton]} 
                  onPress={editServiceName}
                >
                  <Text style={styles.confirmText}>Enregistrer</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </Animated.View>
      
      {/* Bouton flottant de création : uniquement s'il y a au moins un culte
          (sinon, c'est le bouton de l'état vide qui s'affiche) */}
      {services.length > 0 && (
        <View style={styles.notesFloatingWrapper}>
          <RewardedCreateButton
            onAdWatched={handleOpenCreateModal}
            style={styles.notesButton}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.background, 
  },
  listContent: {
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(100),
    paddingTop: verticalScale(8),
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(80),
    paddingHorizontal: scale(40),
  },
  emptyTitle: {
    fontSize: moderateScale(18),
    fontWeight: "700",
    color: COLORS.text,
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  emptyText: {
    fontSize: moderateScale(14),
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(24),
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(12),
    borderRadius: scale(25),
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: verticalScale(4) },
    shadowOpacity: 0.3,
    shadowRadius: scale(8),
    elevation: 4,
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    marginLeft: scale(8),
    fontSize: moderateScale(13),
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: scale(16),
    padding: scale(16),
    marginVertical: verticalScale(6),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: verticalScale(2) },
    shadowOpacity: 0.1,
    shadowRadius: scale(8),
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  cardContent: {
    flex: 1,
    marginRight: scale(12),
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  serviceName: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: COLORS.text,
    flex: 1,
  },
  pinBadge: {
    backgroundColor: COLORS.secondary,
    borderRadius: scale(8),
    padding: scale(4),
    marginLeft: scale(8),
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: scale(16),
  },
  metaText: {
    fontSize: moderateScale(12),
    color: COLORS.textLight,
    marginLeft: scale(4),
  },
  actionsColumn: {
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: verticalScale(120),
  },
  actionBtn: {
    padding: scale(8),
    borderRadius: scale(8),
    backgroundColor: `${COLORS.primary}08`,
  },
  primaryAction: {
    backgroundColor: "#0A1E42",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: verticalScale(1) },
    shadowOpacity: 0.3,
    shadowRadius: scale(4),
    elevation: 2,
  },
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
  modalIcon: {
    backgroundColor: `${COLORS.primary}15`,
    padding: scale(8),
    borderRadius: scale(10),
  },
  input: { 
    backgroundColor: COLORS.background, 
    borderRadius: scale(12), 
    paddingHorizontal: scale(16), 
    paddingVertical: verticalScale(14),
    fontSize: moderateScale(14),
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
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
  notesFloatingWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: verticalScale(20),
    alignItems: "center",    
  },
  notesButton: {
    bottom: verticalScale(50),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    borderRadius: scale(30),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(15),
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: verticalScale(6) },
    shadowOpacity: 0.3,
    shadowRadius: scale(12),
    elevation: 8,
  },
});

export default Culte;