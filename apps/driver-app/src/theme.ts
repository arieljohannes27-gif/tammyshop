import { tokens } from "@mitchellscab/design-tokens";
import { StyleSheet } from "react-native";

export const colors = tokens;

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.paper,
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 24,
  },
  brand: {
    fontSize: 28,
    fontWeight: "800",
    color: tokens.ink,
    letterSpacing: -0.5,
  },
  sub: {
    marginTop: 6,
    fontSize: 15,
    color: tokens.textSecondary,
    lineHeight: 22,
  },
  label: {
    marginTop: 16,
    marginBottom: 6,
    fontSize: 13,
    fontWeight: "600",
    color: tokens.ink,
  },
  input: {
    borderWidth: 1,
    borderColor: tokens.border,
    backgroundColor: tokens.silver,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: tokens.ink,
  },
  btn: {
    marginTop: 20,
    backgroundColor: tokens.mustard,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnSecondary: {
    marginTop: 12,
    backgroundColor: tokens.ink,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnSecondaryText: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.paper,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.ink,
  },
  btnGhost: {
    marginTop: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnGhostText: {
    fontSize: 15,
    fontWeight: "600",
    color: tokens.textSecondary,
  },
  error: {
    marginTop: 12,
    color: tokens.danger,
    fontSize: 14,
  },
  card: {
    marginTop: 16,
    backgroundColor: tokens.silver,
    borderRadius: 22,
    padding: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: tokens.ink,
  },
  cardBody: {
    marginTop: 6,
    fontSize: 14,
    color: tokens.textSecondary,
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  rowBtn: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
});
