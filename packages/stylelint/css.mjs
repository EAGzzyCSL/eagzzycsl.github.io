export default {
  extends: ['stylelint-config-standard', 'stylelint-config-recess-order'],
  rules: {
    'no-empty-source': true,
    'selector-max-type': 0,
    'selector-class-pattern': '^([a-z][a-z0-9]*)(-[a-z0-9]+)*$',
    'selector-id-pattern': '^([a-z][a-z0-9]*)(-[a-z0-9]+)*$',
    // https://stylelint.io/user-guide/rules/list/declaration-block-no-duplicate-properties/
    // consecutive-duplicates也不允许
    'declaration-block-no-duplicate-properties': true,
  },
}
