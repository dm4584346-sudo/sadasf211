import React, { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ArrowLeft, BookOpenCheck, Check, ChevronRight, Crosshair, Shield, Swords, Timer } from 'lucide-react-native';
import { colors, radius } from '@/constants/theme';
import { useDatabase } from '@/db/DatabaseProvider';
import { useAppRouter } from '@/navigation/hooks';
import { Chip, Eyebrow, Heading, Panel, Screen, SectionHeader } from '@/components/ui';

type Role = 'Offlane' | 'Soft Support' | 'Hard Support';

type Pattern = {
  id: string;
  hero: string;
  role: Role;
  window: string;
  title: string;
  read: string;
  habit: string;
  mistake: string;
};

const PATTERNS: Pattern[] = [
  {
    id: 'ck-wave-2',
    hero: 'Chaos Knight',
    role: 'Offlane',
    window: '0:00 – 10:00',
    title: 'Phantasm only after the lane wave commits',
    read: 'Pro offlaners hold Reality Rift and Phantasm until the enemy support leaves the trees to contest the pull. The illusion burst is spent on a wave the enemy cannot walk away from.',
    habit: 'Push the third wave, ward the small camp, then trade with Phantasm while the enemy carry is stuck last-hitting.',
    mistake: 'Phantasm on a full-health hero under their tower with the support still in lane.',
  },
  {
    id: 'ck-tempo',
    hero: 'Chaos Knight',
    role: 'Offlane',
    window: '10:00 – 25:00',
    title: 'Armlet timing is a map clock, not an item clock',
    read: 'Pros start the Armlet fight at the first catapult wave and take the enemy safe-lane T1 instead of farming the item out.',
    habit: 'When Armlet finishes, immediately force one objective with your 4; split the map only if the enemy has two hard saves.',
    mistake: 'Finishing Armlet then farming jungle for two minutes while the enemy recovers.',
  },
  {
    id: 'ck-fight',
    hero: 'Chaos Knight',
    role: 'Offlane',
    window: '25:00 +',
    title: 'Rift the backline, never the frontline',
    read: 'Reality Rift pulls you to the target — pros use it to reach the save support or the ranged core, not the tank walking at them.',
    habit: 'Enter with Phantasm first, let the illusions eat spells, then Rift the hero who is holding a save.',
    mistake: 'Rifting the enemy offlaner and getting body-blocked inside five illusions.',
  },
  {
    id: 'sky-zone',
    hero: 'Skywrath Mage',
    role: 'Soft Support',
    window: '0:00 – 10:00',
    title: 'Arcane Bolt is a zoning tool, not a nuke',
    read: 'Pros trade one Bolt on cooldown to keep the enemy carry off the wave, saving Concussive Shot for the moment they walk forward.',
    habit: 'Stand on the enemy side of the wave, Bolt the carry, back off before the melee creep aggro swaps.',
    mistake: 'Spamming Bolt into the wave and pushing it into a safe lane freeze.',
  },
  {
    id: 'sky-roam',
    hero: 'Skywrath Mage',
    role: 'Soft Support',
    window: '6:00 – 14:00',
    title: 'Smoke with the rune, not after it',
    read: 'Pros leave lane on the minute-6 rune with a Smoke in the bag, so the mid gank happens before the enemy support rotates.',
    habit: 'Buy Smoke at 5:40, take the rune, gank mid, then walk into the offlane fight.',
    mistake: 'Buying Smoke after a lost lane fight and arriving to a map that already reset.',
  },
  {
    id: 'sky-fight',
    hero: 'Skywrath Mage',
    role: 'Hard Support',
    window: '20:00 +',
    title: 'Ancient Seal on the save, Mystic Flare on the corner',
    read: 'The silence goes on the hero who can dispel or heal; the Flare lands where the fight is forced to walk, not where it started.',
    habit: 'Seal the support, Flare the choke the enemy must cross, then Concussive Shot to keep them inside it.',
    mistake: 'Seal and Flare on the same already-dying target, leaving the save hero free.',
  },
];

const ROLES: Role[] = ['Offlane', 'Soft Support', 'Hard Support'];

export default function ProPlayerMode() {
  const db = useDatabase();
  const router = useAppRouter();
  const [role, setRole] = useState<Role>('Offlane');
  const [studied, setStudied] = useState<string[]>([]);

  useFocusEffect(useCallback(() => {
    let active = true;
    db.getAllAsync<{ note: string }>("SELECT note FROM AICoach WHERE source = 'pro-player'")
      .then((rows) => { if (active) setStudied(rows.map((row) => row.note)); })
      .catch(() => { if (active) setStudied([]); });
    return () => { active = false; };
  }, [db]));

  const toggle = (pattern: Pattern) => {
    const isDone = studied.includes(pattern.id);
    setStudied((current) => (isDone ? current.filter((id) => id !== pattern.id) : [...current, pattern.id]));
    const write = isDone
      ? db.runAsync("DELETE FROM AICoach WHERE source = 'pro-player' AND note = ?", pattern.id)
      : db.runAsync("INSERT INTO AICoach (category,note,source,created_at) VALUES (?,?,?,?)", pattern.role, pattern.id, 'pro-player', new Date().toISOString());
    write.catch((error) => Alert.alert('Could not save progress', String(error)));
  };

  const visible = PATTERNS.filter((pattern) => pattern.role === role);
  const doneCount = visible.filter((pattern) => studied.includes(pattern.id)).length;

  return (
    <Screen contentStyle={{ paddingTop: 14, paddingBottom: 40 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ width: 44, height: 44, borderRadius: 14, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
          <ArrowLeft size={18} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Eyebrow color={colors.purple}>PRO PLAYER MODE</Eyebrow>
          <Heading style={{ fontSize: 22 }}>Decision patterns</Heading>
        </View>
      </View>

      <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 18 }}>
        Curated patterns from high-MMR and pro position 3/4/5 play for your two core heroes. Each card is a read, a habit and the mistake it prevents.
      </Text>

      <View style={{ flexDirection: 'row', gap: 7, flexWrap: 'wrap' }}>
        {ROLES.map((item) => <Chip key={item} label={item} selected={role === item} onPress={() => setRole(item)} />)}
      </View>

      <Panel style={{ padding: 14, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <BookOpenCheck size={15} color={colors.purple} />
          <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12 }}>{doneCount}/{visible.length} patterns internalised</Text>
        </View>
        <Text style={{ color: colors.muted, fontSize: 11 }}>Ticks are stored in your local coach memory and reappear on the dashboard.</Text>
      </Panel>

      {visible.map((pattern) => {
        const isDone = studied.includes(pattern.id);
        return (
          <Panel key={pattern.id} style={{ padding: 14, gap: 9, borderColor: isDone ? colors.purpleDeep : colors.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: colors.purple, fontSize: 10, fontWeight: '900', letterSpacing: 1 }}>{pattern.hero.toUpperCase()} · {pattern.window}</Text>
              <Pressable onPress={() => toggle(pattern)} hitSlop={10} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 24, height: 24, borderRadius: 8, borderWidth: 1, borderColor: isDone ? colors.purple : colors.border, backgroundColor: isDone ? colors.purpleSoft : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  {isDone ? <Check size={14} color={colors.purple} /> : null}
                </View>
              </Pressable>
            </View>
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800', lineHeight: 20 }}>{pattern.title}</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 18 }}>{pattern.read}</Text>
            <View style={{ gap: 6 }}>
              <Row icon={<Crosshair size={13} color={colors.green} />} text={pattern.habit} color={colors.textSecondary} />
              <Row icon={<Timer size={13} color={colors.red} />} text={pattern.mistake} color={colors.muted} />
            </View>
          </Panel>
        );
      })}

      <SectionHeader title="Verify it in real matches" subtitle="Open the pro analytics screen and check the pattern against imported games." />
      <Pressable onPress={() => router.push('/analytics/pro' as any)} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <Swords size={16} color={colors.purple} />
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12 }}>Open pro analytics</Text>
        </View>
        <ChevronRight size={16} color={colors.muted} />
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <Shield size={13} color={colors.muted} />
        <Text style={{ color: colors.muted, fontSize: 10, flex: 1 }}>Patterns are curated study notes, not match results. Match data always comes from OpenDota.</Text>
      </View>
    </Screen>
  );
}

function Row({ icon, text, color }: { icon: React.ReactNode; text: string; color: string }) {
  return <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>{icon}<Text style={{ flex: 1, color, fontSize: 11, lineHeight: 16 }}>{text}</Text></View>;
}
