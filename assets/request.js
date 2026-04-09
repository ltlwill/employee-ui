(function(w){
    w.HttpRequester = {
        doGet: function(url, params, config){
            this.xmlHttpRequest(Object.assign(config || {}, {url, params}, {'method': 'get'}));        
        },
        doPost: function(url, params, data, config){
            this.xmlHttpRequest(Object.assign(config || {}, {url, params, data}, {'method': 'post'})); 
        },
        xmlHttpRequest: function(_config = {
            method: 'get',
            url: '',
            async: true,
            params: undefined,  
            data: undefined,  
            headers: {},
            onSuccess: function(response, xhr){},
            onError: function(response, xhr){}
        }){
            const config = Object.assign({}, _config);
            const xhr = new XMLHttpRequest();
            const url = this.createUrl(config.url, config.params);
            xhr.open(config.method, url, config.async === undefined ? true : config.async);
            config.headers = config.headers || {};
            if(!this.containsKey(config.headers, 'content-type')){
              config.headers['content-type'] = 'application/json;charset=UTF-8';      
            }
            
            Object.keys(config.headers).forEach(key => {
                xhr.setRequestHeader(key, config.headers[key])
            });
            
            xhr.onreadystatechange = function() {
                if (xhr.readyState === XMLHttpRequest.DONE) {
                    if (xhr.status === 200) {
                        const resText = xhr.responseText || '';
                        const res = resText ? JSON.parse(resText) : {};
                        if(typeof config.onSuccess === 'function'){
                            config.onSuccess(res, xhr);
                        }
                    } else {
                        console.error('Error:', xhr.status, xhr.statusText);
                        const res = xhr.responseText ? JSON.parse(xhr.responseText) : {};
                        if(typeof config.onError === 'function'){
                            config.onError(res, xhr);
                        }
                    }
                }
            };
            
            xhr.onerror = function(err) {
                if(typeof config.onError === 'function'){
                    config.onError(err, xhr);
                }
            };
            
            if(config.method.toLowerCase() === 'post' && config.data){
                xhr.send(JSON.stringify(config.data));
            } else {
                xhr.send();
            }
        },
        containsKey: function(obj, key){
            return (Object.keys(obj || {}) || []).findIndex(k => {
                if(k.indexOf(';') > -1){
                    k = k.split(';')[0];
                }
                return String(k.toLowerCase()) === String(key.toLowerCase());
            }) > -1; 
        },
        createUrl: function(url, params){
            if(url && params){
                const hasQuery = url.indexOf('?') > -1;
                url = hasQuery ? url : url + '?';
                const paramsArray = Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`);
                url += hasQuery ? '&' : '';
                url += paramsArray.join('&');
            }        
            return url;
        }
    }
})(window);
