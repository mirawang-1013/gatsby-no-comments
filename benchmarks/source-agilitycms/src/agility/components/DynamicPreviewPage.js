const DynamicPreviewPage = ({ pageContext }) => {
    if(typeof window !== `undefined`){
        
        const contentID = getParameterByName({ name: `ContentID`, url: window.location.href });
        const itemPath = pageContext.redirects[contentID];

        
        if(itemPath) {
            
            window.location = itemPath;
        } else {
            
            
            let path = pageContext.redirects[Object.keys(pageContext.redirects)[0]];
            
            const parentPath = path.substring(0, path.lastIndexOf('/'));
            
            window.location = parentPath;
        }
    }
    
    return null;
}

const getParameterByName = ({ name, url}) => {
    if (!url) url = window.location.href;
    name = name.replace(/[[\]]/g, '\\$&');
    var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)'),
        results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
}

export default DynamicPreviewPage;