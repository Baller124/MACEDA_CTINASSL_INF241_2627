export function NavigationPanel({
  onHome,
  onTeaMenu,
  onSushiMenu,
  onViewCart,
  onMyAccount,
  onLogout,
}) {
  return (
    <>
      <h2>Urban Roll</h2>
      <button className="panel-link" type="button" onClick={onHome}>Home</button>
      <button className="panel-link" type="button" onClick={onTeaMenu}>Tea menu</button>
      <button className="panel-link" type="button" onClick={onSushiMenu}>Sushi menu</button>
      <button className="panel-link" type="button" onClick={onViewCart}>View cart</button>
      <button className="panel-link" type="button" onClick={onMyAccount}>My account</button>
      <button className="panel-link" type="button" onClick={onLogout}>Log out</button>
    </>
  )
}
