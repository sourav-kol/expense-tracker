export function replaceMergeFields(template: string, replacements: { [key: string]: string }): string {
    return template.replace(/{{(.*?)}}/g, (match, key) => {
        return replacements[key.trim()] || match;
    });
}
