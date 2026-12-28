window.mvc = {};
mvc.model = {};
mvc.view = {};
mvc.view['/'] = async(token) => {
  console.log(token);
  try {
    var users = JSON.parse(await ajax("raw/asset/json/suggested-people.json"));
    console.log(8, {users});
    var template = document.getElementById("template-users");
    var u = 0;
    do {
      var clone = template.content.firstElementChild.cloneNode(true);
      template.previousElementSibling.append(clone);
      u++;
    } while(u < 10)
    
    var repos = JSON.parse(await ajax("raw/asset/json/featured-repos.json"));
    console.log(8, {repos});
    var template = document.getElementById("template-repos");
    var u = 0;
    do {
      var clone = template.content.firstElementChild.cloneNode(true);
      template.previousElementSibling.append(clone);
      u++;
    } while(u < 15)
  } catch(e) {
    console.log(e);
  }
}
mvc.controller = {};
mvc.controller.logout = () => {
  localStorage.removeItem('github-token');
  document.body.removeAttribute('auth');
}
mvc.controller.token = async(event) => {
  event.preventDefault();
  var githubToken = event.target.querySelector('input[type="password"]').value;
  //alert(githubToken);
  try {
    var user = await github.users.token(githubToken);
    console.log("Checking token... ", {githubToken, user});
    localStorage.setItem('github-token', githubToken);
    document.body.setAttribute("auth", githubToken);
    mvc.view['/'](githubToken);
  } catch(e) {
    alert('Invalid Access Token');
  }
};
document.addEventListener("DOMContentLoaded", () => {
  var githubToken = localStorage.getItem("github-token");
  if(githubToken) {
    document.body.setAttribute("auth", githubToken);   
  }
  mvc.view['/'](githubToken); 
});
