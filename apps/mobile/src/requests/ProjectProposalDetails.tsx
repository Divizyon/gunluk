import { StyleSheet, Text, View } from 'react-native';

import { RENK } from '../giris/tema';
import { isProjectProposal, PROJECT_PROPOSAL_FIELDS, type ProjectProposal } from './project-proposal';

type Props = {
  /** Talebin türü (request_types.code). Proje önerisi değilse bölüm hiç çizilmez. */
  requestTypeCode: string;
  /** fetchProjectProposal'ın sonucu; henüz yüklenmediyse ya da satır yoksa null. */
  proposal: ProjectProposal | null;
};

// 22 · GNL-2.3-T3 · Talep detayındaki "Proje önerisi" bölümü.
// Detay ekranı (18 · GNL-2.6-T3) bu bileşeni açıklamanın altına ekler:
//   <ProjectProposalDetails requestTypeCode={talep.typeCode} proposal={proposal} />
// Diğer türlerde ve alanlar yokken hiçbir şey göstermez (AC4, "Dikkat" maddesi).
export default function ProjectProposalDetails({ requestTypeCode, proposal }: Props) {
  if (!isProjectProposal(requestTypeCode) || proposal === null) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Proje önerisi
      </Text>
      {PROJECT_PROPOSAL_FIELDS.map((field) => (
        <View key={field.key} style={styles.field}>
          <Text style={styles.fieldTitle} accessibilityRole="header">
            {field.title}
          </Text>
          <Text style={styles.fieldValue}>{proposal[field.key]}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 16,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: RENK.kenar,
    borderRadius: 8,
    backgroundColor: RENK.yuzey,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: RENK.metin },
  field: { gap: 4 },
  fieldTitle: { fontSize: 14, fontWeight: '600', color: RENK.ikincil },
  fieldValue: { fontSize: 15, color: RENK.metin },
});
